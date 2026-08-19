"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, RotateCcw, Search, Sparkles, WandSparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  Controller,
  type FieldPath,
  type Resolver,
  useForm,
  useWatch,
} from "react-hook-form";
import { BinaryChoice } from "@/components/event/binary-choice";
import { ChoiceSelect } from "@/components/event/choice-select";
import {
  EventPreview,
  type EventFiles,
} from "@/components/event/event-preview";
import { FileUploadField } from "@/components/event/file-upload-field";
import { FormNavigation } from "@/components/event/form-navigation";
import { FormStep } from "@/components/event/form-step";
import { requestAi, type EventDraft } from "@/lib/ai-client";
import { usePreferences } from "@/components/ui-preferences";
import {
  birimOnerileri,
  etkinlikTemasiOptions,
  faaliyetTuruOptions,
  faaliyetYurutucusuOptions,
  katilimTuruOptions,
  ulusalUluslararasiOptions,
  yarismaTuruOptions,
} from "@/lib/event-options";
import {
  eventSchema,
  type EventFormValues,
} from "@/lib/validations/event-schema";

const stepNames = [
  "Temel Bilgiler",
  "Sınıflandırma",
  "Katılım ve Kapsam",
  "Ekler",
  "Önizleme ve Onay",
];

const stepFields: Array<Array<FieldPath<EventFormValues>>> = [
  ["faaliyetId", "faaliyetAdi", "baslamaTarihi", "duzenleyenBirim"],
  [
    "ulusalUluslararasi",
    "faaliyetTuru",
    "etkinlikTemasi",
    "faaliyetYurutucusu",
    "yarismaTuru",
    "katilimTuru",
  ],
  [
    "kaliteKulturunuYayginlastirmaAmaci",
    "yurtDisiKatilimciSayisi",
    "kariyerMerkeziFaaliyeti",
    "bagimliliklaMucadeleFaaliyeti",
    "dezavantajliGruplaraYonelik",
    "sektorIsBirligi",
    "gonulluKontenjani",
  ],
  ["webSayfasiLinki", "ciktiAciklamasi"],
  [],
];

const emptyFiles: EventFiles = {
  PROGRAM: [],
  KATILIMCI_LISTESI: [],
  AFIS_BROSUR: [],
  ETKINLIK_CIKTISI: [],
};

function generatedId() {
  return `T${String(Math.floor(24 + Math.random() * 900)).padStart(5, "0")}`;
}

export function EventForm() {
  const { locale } = usePreferences();
  const [step, setStep] = useState(0);
  const [files, setFiles] = useState<EventFiles>(emptyFiles);
  const [busy, setBusy] = useState(false);
  const [apiError, setApiError] = useState("");
  const [successId, setSuccessId] = useState("");
  const [unitQuery, setUnitQuery] = useState("");
  const [aiKeywords, setAiKeywords] = useState("eğitim, teknoloji, çocuklar");
  const [draftReady, setDraftReady] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiMaterials, setAiMaterials] = useState<string[]>([]);
  useEffect(() => {
    setAiKeywords((current) => ["eğitim, teknoloji, çocuklar", "education, technology, children"].includes(current)
      ? locale === "en" ? "education, technology, children" : "eğitim, teknoloji, çocuklar"
      : current);
  }, [locale]);
  const autoId = useMemo(() => generatedId(), []);
  const {
    register,
    control,
    trigger,
    getValues,
    setValue,
    reset,
    formState: { errors },
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema) as Resolver<EventFormValues>,
    mode: "onTouched",
    defaultValues: {
      faaliyetId: autoId,
      faaliyetAdi: "",
      baslamaTarihi: "",
      duzenleyenBirim: "",
      yurtDisiKatilimciSayisi: 0,
      gonulluKontenjani: 12,
      webSayfasiLinki: "",
      ciktiAciklamasi: "",
    },
  });
  const values = useWatch({ control });
  const filteredUnits = birimOnerileri.filter((unit) =>
    unit.toLocaleLowerCase("tr-TR").includes(unitQuery.toLocaleLowerCase("tr-TR")),
  );

  async function next() {
    const valid = await trigger(stepFields[step], { shouldFocus: true });
    if (!valid) return;
    if (step === 3) {
      const allValid = await trigger(undefined, { shouldFocus: true });
      if (!allValid) return;
    }
    setStep((current) => Math.min(stepNames.length - 1, current + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function confirm() {
    const valid = await trigger(undefined, { shouldFocus: true });
    if (!valid) {
      setStep(0);
      return;
    }
    setBusy(true);
    setApiError("");
    try {
      const formData = new FormData();
      formData.set("form", JSON.stringify(getValues()));
      Object.entries(files).forEach(([category, items]) => {
        items.forEach((file) => formData.append(category, file));
      });
      const response = await fetch("/api/etkinlikler", {
        method: "POST",
        body: formData,
      });
      const result = (await response.json()) as {
        success: boolean;
        message?: string;
        data?: { faaliyetId: string };
      };
      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message || "Etkinlik kaydedilemedi.");
      }
      setSuccessId(result.data.faaliyetId);
      reset({
        faaliyetId: generatedId(),
        faaliyetAdi: "",
        baslamaTarihi: "",
        duzenleyenBirim: "",
        yurtDisiKatilimciSayisi: 0,
        gonulluKontenjani: 12,
        webSayfasiLinki: "",
        ciktiAciklamasi: "",
      });
      setFiles(emptyFiles);
    } catch (error) {
      setApiError(
        error instanceof Error
          ? error.message
          : "Etkinlik kaydedilirken bir sorun oluştu.",
      );
    } finally {
      setBusy(false);
    }
  }

  function restart() {
    setSuccessId("");
    setStep(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function generateAiDraft() {
    setAiBusy(true);
    setAiError("");
    setDraftReady(false);
    try {
      const draft = await requestAi<EventDraft>("event_draft", { keywords: aiKeywords });
      setValue("faaliyetAdi", draft.title, { shouldDirty: true, shouldValidate: true });
      setValue("duzenleyenBirim", draft.organizer, { shouldDirty: true, shouldValidate: true });
      setValue("gonulluKontenjani", draft.capacity, { shouldDirty: true });
      setValue("ciktiAciklamasi", draft.description, { shouldDirty: true });
      setUnitQuery("");
      setAiMaterials(draft.materials);
      setDraftReady(true);
    } catch (error) {
      setAiError(error instanceof Error ? error.message : "Yapay zekâ taslağı oluşturulamadı.");
    } finally {
      setAiBusy(false);
    }
  }

  if (successId) {
    return (
      <section className="event-success paper-card">
        <span>
          <CheckCircle2 aria-hidden="true" size={38} />
        </span>
        <p className="eyebrow">Kayıt tamamlandı</p>
        <h2>Etkinliğin başarıyla oluşturuldu.</h2>
        <p>
          Resmî şablonla uyumlu kayıt, ekleriyle birlikte güvenli biçimde
          saklandı.
        </p>
        <div>
          <small>Toplantı / Faaliyet ID</small>
          <strong>{successId}</strong>
        </div>
        <button className="primary-button" type="button" onClick={restart}>
          <RotateCcw aria-hidden="true" size={17} />
          Yeni etkinlik oluştur
        </button>
      </section>
    );
  }

  return (
    <div className="event-form-layout">
      <section className="event-ai-draft paper-card" aria-labelledby="event-ai-title">
        <span className="feature-icon coral"><WandSparkles aria-hidden="true" /></span>
        <div>
          <p className="eyebrow">AI etkinlik taslağı</p>
          <h2 id="event-ai-title">Fikri yaz, taslağı birlikte kuralım.</h2>
          <p>Fikrini doğal dille yaz; ilan başlığı, açıklaması, kontenjanı ve gerekli malzemeler otomatik hazırlansın.</p>
        </div>
        <label>
          <span>Anahtar kelimeler</span>
          <input value={aiKeywords} onChange={(event) => { setAiKeywords(event.target.value); setDraftReady(false); setAiError(""); }} placeholder="ör. çevre, hafta sonu, takım" />
        </label>
        <button className="primary-button" type="button" disabled={aiBusy} onClick={() => void generateAiDraft()}><Sparkles aria-hidden="true" size={17} /> {aiBusy ? "Qwen hazırlıyor…" : "Taslak oluştur"}</button>
        {draftReady && <div className="ai-draft-result" role="status"><p className="ai-draft-success"><CheckCircle2 aria-hidden="true" size={16} /> Taslak Qwen modeliyle forma aktarıldı. Yayınlamadan önce alanları gözden geçir.</p>{aiMaterials.length > 0 && <div><strong>Gerekli malzemeler</strong><ul>{aiMaterials.map((material) => <li key={material}>{material}</li>)}</ul></div>}</div>}
        {aiError && <p className="ai-draft-error" role="alert">{aiError}</p>}
      </section>
      <aside className="step-sidebar">
        <p className="eyebrow">Form ilerlemesi</p>
        <ol>
          {stepNames.map((name, index) => (
            <li
              key={name}
              className={
                index === step ? "is-active" : index < step ? "is-complete" : ""
              }
            >
              <button
                type="button"
                disabled={index > step}
                onClick={() => index <= step && setStep(index)}
              >
                <span>{index < step ? "✓" : index + 1}</span>
                <div>
                  <small>Adım {index + 1}</small>
                  <strong>{name}</strong>
                </div>
              </button>
            </li>
          ))}
        </ol>
        <div className="draft-note">
          <strong>Taslak korunuyor</strong>
          <span>Adımlar arasında geçerken bilgilerin kaybolmaz.</span>
        </div>
      </aside>

      <div className="event-form paper-card">
        {step === 0 && (
          <FormStep
            eyebrow="1 · Temel bilgiler"
            title="Etkinliğini tanımla"
            description="Resmî Excel şablonundaki temel kimlik ve tarih alanlarını doldur."
          >
            <div className="form-grid">
              <label className="form-field">
                Toplantı / Faaliyet ID
                <span>
                  Otomatik oluşturuldu; istersen T00024 biçiminde değiştirebilirsin.
                </span>
                <input {...register("faaliyetId")} placeholder="T00024" />
                {errors.faaliyetId && (
                  <em className="form-error">{errors.faaliyetId.message}</em>
                )}
              </label>
              <label className="form-field">
                Başlama tarihi
                <span>Geçmiş veya gelecek bir tarih seçebilirsin.</span>
                <input type="date" {...register("baslamaTarihi")} />
                {errors.baslamaTarihi && (
                  <em className="form-error">{errors.baslamaTarihi.message}</em>
                )}
              </label>
              <label className="form-field span-two">
                Toplantının / Faaliyetin Adı
                <span>Etkinliğin resmî kayıtlarda görünecek tam adı.</span>
                <input
                  {...register("faaliyetAdi")}
                  placeholder="Örn. Yapay Zekâ ile İyilik Hackathonu"
                />
                {errors.faaliyetAdi && (
                  <em className="form-error">{errors.faaliyetAdi.message}</em>
                )}
              </label>
              <div className="form-field span-two searchable-unit">
                <label htmlFor="unit-search">
                  Düzenleyen Birim
                  <span>
                    Fakülte, bölüm, enstitü veya araştırma merkezi adını yaz.
                  </span>
                </label>
                <div className="search-input">
                  <Search aria-hidden="true" size={17} />
                  <input
                    id="unit-search"
                    value={values.duzenleyenBirim ?? ""}
                    placeholder="Birim ara veya yeni bir birim yaz"
                    onChange={(event) => {
                      setUnitQuery(event.target.value);
                      setValue("duzenleyenBirim", event.target.value, {
                        shouldValidate: true,
                        shouldDirty: true,
                      });
                      void trigger("duzenleyenBirim");
                    }}
                  />
                </div>
                {unitQuery && filteredUnits.length > 0 && (
                  <div className="unit-suggestions">
                    {filteredUnits.map((unit) => (
                      <button
                        key={unit}
                        type="button"
                        onClick={() => {
                          setValue("duzenleyenBirim", unit, {
                            shouldValidate: true,
                            shouldDirty: true,
                          });
                          setUnitQuery("");
                          void trigger("duzenleyenBirim");
                        }}
                      >
                        {unit}
                      </button>
                    ))}
                  </div>
                )}
                {errors.duzenleyenBirim && (
                  <em className="form-error">
                    {errors.duzenleyenBirim.message}
                  </em>
                )}
              </div>
            </div>
          </FormStep>
        )}

        {step === 1 && (
          <FormStep
            eyebrow="2 · Sınıflandırma"
            title="Resmî kategorileri seç"
            description="Seçenekler üniversitelerin kullandığı Excel veri doğrulama değerleriyle aynıdır."
          >
            <div className="form-grid">
              <Controller
                control={control}
                name="ulusalUluslararasi"
                render={({ field }) => (
                  <ChoiceSelect
                    label="Ulusal / Uluslararası"
                    value={field.value}
                    options={ulusalUluslararasiOptions}
                    error={errors.ulusalUluslararasi?.message}
                    onChange={field.onChange}
                  />
                )}
              />
              <Controller
                control={control}
                name="faaliyetTuru"
                render={({ field }) => (
                  <ChoiceSelect
                    label="Faaliyet Türü"
                    value={field.value}
                    options={faaliyetTuruOptions}
                    error={errors.faaliyetTuru?.message}
                    onChange={field.onChange}
                  />
                )}
              />
              <Controller
                control={control}
                name="etkinlikTemasi"
                render={({ field }) => (
                  <ChoiceSelect
                    label="Etkinlik Teması"
                    value={field.value}
                    options={etkinlikTemasiOptions}
                    error={errors.etkinlikTemasi?.message}
                    onChange={field.onChange}
                  />
                )}
              />
              <Controller
                control={control}
                name="faaliyetYurutucusu"
                render={({ field }) => (
                  <ChoiceSelect
                    label="Faaliyet Yürütücüsü"
                    value={field.value}
                    options={faaliyetYurutucusuOptions}
                    error={errors.faaliyetYurutucusu?.message}
                    onChange={field.onChange}
                  />
                )}
              />
              <Controller
                control={control}
                name="yarismaTuru"
                render={({ field }) => (
                  <ChoiceSelect
                    label="Etkinlik Yarışma İçeriyor Mu?"
                    value={field.value}
                    options={yarismaTuruOptions}
                    error={errors.yarismaTuru?.message}
                    onChange={field.onChange}
                  />
                )}
              />
              <Controller
                control={control}
                name="katilimTuru"
                render={({ field }) => (
                  <ChoiceSelect
                    label="Katılım Türü"
                    value={field.value}
                    options={katilimTuruOptions}
                    error={errors.katilimTuru?.message}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>
          </FormStep>
        )}

        {step === 2 && (
          <FormStep
            eyebrow="3 · Katılım ve kapsam"
            title="Etkinliğin kapsamını belirt"
            description="Evet/Hayır alanlarının her biri için açık bir seçim yap."
          >
            <div className="form-grid">
              <label className="form-field">
                Yurt Dışından Katılımcı Sayısı
                <span>Yalnızca sıfır veya pozitif tam sayı.</span>
                <input
                  type="number"
                  min={0}
                  step={1}
                  {...register("yurtDisiKatilimciSayisi", {
                    valueAsNumber: true,
                  })}
                />
                {errors.yurtDisiKatilimciSayisi && (
                  <em className="form-error">
                    {errors.yurtDisiKatilimciSayisi.message}
                  </em>
                )}
              </label>
              <label className="form-field">
                Gönüllü Kontenjanı
                <span>Etkinlikte onaylanabilecek öğrenci sayısı.</span>
                <input
                  type="number"
                  min={0}
                  step={1}
                  {...register("gonulluKontenjani", { valueAsNumber: true })}
                />
              </label>
              {(
                [
                  [
                    "kaliteKulturunuYayginlastirmaAmaci",
                    "Kalite Kültürünü Yaygınlaştırma Amacı Var Mı?",
                  ],
                  [
                    "kariyerMerkeziFaaliyeti",
                    "Kariyer Merkezi Faaliyeti Mi?",
                  ],
                  [
                    "bagimliliklaMucadeleFaaliyeti",
                    "Bağımlılıkla Mücadele Kapsamında Bir Faaliyet Mi?",
                  ],
                  [
                    "dezavantajliGruplaraYonelik",
                    "Dezavantajlı Gruplara Yönelik Faaliyet Mi?",
                  ],
                  ["sektorIsBirligi", "Sektör İş Birliği Var Mı?"],
                ] as const
              ).map(([name, label]) => (
                <Controller
                  key={name}
                  control={control}
                  name={name}
                  render={({ field }) => (
                    <BinaryChoice
                      label={label}
                      value={field.value}
                      error={errors[name]?.message}
                      onChange={field.onChange}
                    />
                  )}
                />
              ))}
            </div>
          </FormStep>
        )}

        {step === 3 && (
          <FormStep
            eyebrow="4 · Ekler"
            title="Belge ve materyalleri ekle"
            description="Sürükle-bırak ile birden fazla dosya yükleyebilir, göndermeden önce listeden çıkarabilirsin."
          >
            <div className="file-grid">
              <FileUploadField
                title="Toplantı / Etkinlik Programı"
                description="PDF, DOC, DOCX veya görsel"
                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp"
                files={files.PROGRAM}
                onChange={(items) => setFiles((all) => ({ ...all, PROGRAM: items }))}
              />
              <FileUploadField
                title="Katılımcı Listesi"
                description="XLS, XLSX, CSV, PDF, DOC veya DOCX"
                accept=".xls,.xlsx,.csv,.pdf,.doc,.docx"
                files={files.KATILIMCI_LISTESI}
                onChange={(items) =>
                  setFiles((all) => ({ ...all, KATILIMCI_LISTESI: items }))
                }
              />
              <FileUploadField
                title="Afiş / Broşür"
                description="PNG, JPG, JPEG, WEBP veya PDF"
                accept=".png,.jpg,.jpeg,.webp,.pdf"
                files={files.AFIS_BROSUR}
                onChange={(items) =>
                  setFiles((all) => ({ ...all, AFIS_BROSUR: items }))
                }
              />
              <FileUploadField
                title="Etkinlik / Toplantı Çıktıları"
                description="Rapor, bildiri, basın bülteni veya görsel materyal"
                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp,.mp4"
                files={files.ETKINLIK_CIKTISI}
                onChange={(items) =>
                  setFiles((all) => ({ ...all, ETKINLIK_CIKTISI: items }))
                }
              />
            </div>
            <div className="form-grid attachment-text-fields">
              <label className="form-field">
                Web Sayfası Linki
                <span>İsteğe bağlı; http:// veya https:// ile başlamalı.</span>
                <input
                  type="url"
                  {...register("webSayfasiLinki")}
                  placeholder="https://universite.edu.tr/etkinlik"
                />
                {errors.webSayfasiLinki && (
                  <em className="form-error">
                    {errors.webSayfasiLinki.message}
                  </em>
                )}
              </label>
              <label className="form-field">
                Etkinlik / Toplantı Çıktıları Açıklaması
                <span>Kitap, dergi, sonuç raporu veya diğer çıktı bilgileri.</span>
                <textarea
                  rows={4}
                  {...register("ciktiAciklamasi")}
                  placeholder="Beklenen veya tamamlanan çıktıları açıklayın."
                />
              </label>
            </div>
          </FormStep>
        )}

        {step === 4 && (
          <FormStep
            eyebrow="5 · Önizleme ve onay"
            title="Son bir kez kontrol et"
            description="Veriler henüz kaydedilmedi. Düzenlemeye dönebilir veya onaylayıp kaydedebilirsin."
          >
            <EventPreview values={values as EventFormValues} files={files} />
            {apiError && (
              <div className="api-error" role="alert">
                {apiError}
              </div>
            )}
          </FormStep>
        )}

        <FormNavigation
          step={step}
          lastStep={stepNames.length - 1}
          busy={busy}
          onBack={() => {
            setStep((current) => Math.max(0, current - 1));
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onNext={next}
          onConfirm={confirm}
        />
      </div>
    </div>
  );
}
