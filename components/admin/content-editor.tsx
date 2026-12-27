"use client";

import { startTransition, useActionState, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronRightIcon,
  ImageUpIcon,
  LoaderCircleIcon,
  PlusIcon,
  Trash2Icon,
  VideoIcon,
  XIcon,
} from "lucide-react";

import { saveSiteContent, type ContentFormState } from "@/app/admin/actions";
import { blank, isFixed, isMediaAsset, isObject, itemTemplate } from "@/lib/content-shape";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { uploadFile } from "@/components/admin/upload-file";

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
type JsonObject = { [key: string]: Json };

/* ------------------------------------------------------------------ */
/* Labels                                                              */
/* ------------------------------------------------------------------ */

const LABELS: Record<string, string> = {
  title: "Titre",
  year: "Année",
  client: "Client",
  story: "Texte de la page",
  meta: "Ligne courte à côté du titre",
  figure: "Grand chiffre",
  points: "Points clés",
  place: "Lieu",
  latest: "Texte avant le dernier projet (menu)",
  home: "Page d'accueil",
  intro: "Introduction",
  aboutCta: "Bouton « À propos »",
  allProjects: "Bandeau « tous les projets »",
  clients: "Titre du mur de logos",
  journalTitle: "Titre du journal",
  journalIntro: "Texte du journal",
  closing: "Bas de la page d'accueil",
  projects: "Pages projets",
  next: "Projet suivant",
  about: "Page À propos",
  statement: "Phrase qui s'éclaire au défilement",
  photoBand: "Mots sur la photo plein écran",
  videoBand: "Mots sur la vidéo plein écran",
  commissions: "Titre des services",
  journal: "Pages journal",
  read: "Lien de lecture",
  minutes: "Durée de lecture",
  more: "Autres articles",
  contact: "Page Contact",
  workWithMe: "Titre de l'introduction",
  basedIn: "Titre du lieu",
  socials: "Titre des réseaux",
  direct: "Texte avant l'e-mail",
  menu: "Menu mobile",
  notes: "Petits textes sous les liens",
  notFound: "Page introuvable (404)",
  work: "Bouton vers les projets",
  eyebrow: "Surtitre",
  description: "Texte",
  label: "Texte",
  href: "Lien",
  cta: "Bouton",
  primaryCta: "Bouton principal",
  secondaryCta: "Bouton secondaire",
  items: "Éléments",
  availability: "Bandeau de disponibilité",
  titleLines: "Lignes du titre",
  proof: "Preuve sociale",
  rating: "Note (sur 5)",
  avatars: "Avatars",
  extraCount: "Compteur",
  viewfinder: "Viseur",
  rec: "Texte REC",
  timecode: "Timecode",
  settings: "Réglages affichés",
  image: "Image",
  paragraphs: "Paragraphes",
  media: "Visuel",
  asset: "Image",
  assets: "Images",
  before: "Image avant",
  after: "Image après",
  beforeLabel: "Libellé « avant »",
  afterLabel: "Libellé « après »",
  steps: "Étapes",
  name: "Nom",
  role: "Rôle",
  logo: "Logo",
  value: "Valeur",
  prefix: "Avant le chiffre",
  suffix: "Après le chiffre",
  quote: "Citation",
  avatar: "Photo",
  plans: "Formules",
  badge: "Badge",
  price: "Prix",
  currency: "Devise (EUR, USD…)",
  period: "Période",
  features: "Ce qui est inclus",
  footnote: "Note sous les tarifs",
  text: "Texte",
  link: "Lien",
  emailLabel: "Libellé de l'e-mail",
  followLabel: "Libellé des réseaux",
  calendar: "Calendrier",
  timezone: "Fuseau horaire",
  unavailableWeekdays: "Jours fermés (0 = dimanche, 1 = lundi … 6 = samedi)",
  slots: "Créneaux horaires",
  emptyState: "Message quand aucun créneau",
  timesLabel: "Titre des créneaux",
  selectTimeLabel: "Invitation à choisir un créneau",
  requestLabel: "Bouton de demande ({date} et {time} sont remplacés)",
  mailSubject: "Objet de l'e-mail ({date} et {time} sont remplacés)",
  mailBody: "Corps de l'e-mail ({date} et {time} sont remplacés)",
  form: "Formulaire de réservation",
  nameLabel: "Libellé du champ nom",
  emailInputLabel: "Libellé du champ e-mail",
  messageLabel: "Libellé du champ projet",
  messagePlaceholder: "Exemple dans le champ projet",
  sendingLabel: "Bouton pendant l'envoi",
  successTitle: "Titre après réservation",
  successText: "Message après réservation ({date} et {time} sont remplacés)",
  invalidText: "Message si nom ou e-mail invalide",
  errorText: "Message si l'envoi échoue",
  fallbackLabel: "Bouton de secours (envoi par e-mail)",
  newBookingLabel: "Bouton « réserver un autre créneau »",
  question: "Question",
  answer: "Réponse",
  links: "Liens",
  tagline: "Accroche",
  copyright: "Copyright ({year} est remplacé)",
  backToTop: "Bouton « retour en haut »",
  videoSrc: "Vidéo",
  src: "Vidéo",
  filterLabel: "Libellé des filtres (accessibilité)",
  filters: "Filtres",
  verifiedLabel: "Libellé « client vérifié »",
  filmLabel: "Libellé « vidéo »",
  viewLabel: "Bouton « voir le projet »",
  openLabel: "Libellé d'ouverture (accessibilité)",
  playLabel: "Libellé de lecture (accessibilité)",
  closeLabel: "Libellé de fermeture (accessibilité)",
};

/** Name of one item, per list. */
const ITEM_LABELS: Record<string, string> = {
  items: "Élément",
  steps: "Étape",
  plans: "Formule",
  paragraphs: "Paragraphe",
  story: "Paragraphe",
  points: "Point",
  notes: "Texte",
  photoBand: "Mot",
  videoBand: "Mot",
  features: "Ligne",
  links: "Lien",
  slots: "Créneau",
  titleLines: "Ligne",
  settings: "Réglage",
  avatars: "Avatar",
  assets: "Image",
  filters: "Filtre",
  unavailableWeekdays: "Jour",
};

/** Text fields shown as multi-line boxes. */
const LONG_KEYS = new Set(["description", "answer", "quote", "mailBody", "paragraphs", "story", "statement", "journalIntro", "text", "successText", "errorText"]);

function labelFor(key: string) {
  return LABELS[key] ?? key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
}

/** Readable title of a list item: its title, name, question… */
function itemTitle(listKey: string, item: Json, index: number) {
  const fallback = `${ITEM_LABELS[listKey] ?? "Élément"} ${index + 1}`;
  if (!isObject(item)) return fallback;
  for (const key of ["title", "name", "question", "label", "eyebrow"]) {
    const value = item[key];
    if (typeof value === "string" && value.trim()) return value;
  }
  return fallback;
}

/* ------------------------------------------------------------------ */
/* Fields                                                              */
/* ------------------------------------------------------------------ */

type FieldProps = {
  name: string;
  value: Json;
  /** Default content at the same place, used to create new list items. */
  template: Json | undefined;
  onChange: (value: Json) => void;
  /** The object holding this field (lets "src" know it's a video). */
  parent?: JsonObject;
  onUploadingChange: (uploading: boolean) => void;
  hideLabel?: boolean;
  /** Fields to leave out inside this one, e.g. "items.media". */
  hiddenKeys?: readonly string[];
};

/** Hidden fields that concern what is inside `key`: ["items.media"] -> ["media"]. */
const hiddenInside = (key: string, hiddenKeys?: readonly string[]) =>
  hiddenKeys?.filter((path) => path.startsWith(`${key}.`)).map((path) => path.slice(key.length + 1));

function Field(props: FieldProps) {
  const { name, value, parent } = props;
  if (name === "id" || isFixed(name, value)) return null;

  if (typeof value === "string") {
    const isVideo = name === "videoSrc" || (name === "src" && parent?.type === "video");
    return isVideo ? <VideoField {...props} value={value} /> : <TextField {...props} value={value} />;
  }
  if (typeof value === "number") return <NumberField {...props} value={value} />;
  if (typeof value === "boolean") return <BooleanField {...props} value={value} />;
  if (Array.isArray(value)) return <ListField {...props} value={value} />;
  if (isMediaAsset(value)) return <MediaField {...props} value={value} />;
  if (isObject(value)) return <GroupField {...props} value={value} />;
  return null;
}

function TextField({ name, value, onChange, hideLabel }: Omit<FieldProps, "value"> & { value: string }) {
  const id = useId();
  const long = LONG_KEYS.has(name) || value.length > 80 || value.includes("\n");
  return (
    <div className="space-y-2">
      <label htmlFor={id} className={cn("block text-sm font-medium", hideLabel && "sr-only")}>
        {labelFor(name)}
      </label>
      {long ? (
        <textarea
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={Math.min(10, Math.max(3, Math.ceil(value.length / 70) + value.split("\n").length - 1))}
          className={cn(
            "flex w-full min-w-0 rounded-md border border-input bg-surface px-3 py-2 text-sm text-foreground outline-none",
            "transition-[border-color,box-shadow] placeholder:text-muted-foreground/70",
            "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/40",
          )}
        />
      ) : (
        <Input id={id} value={value} onChange={(event) => onChange(event.target.value)} />
      )}
    </div>
  );
}

function NumberField({ name, value, onChange, hideLabel }: Omit<FieldProps, "value"> & { value: number }) {
  const id = useId();
  const [text, setText] = useState(String(value));
  // Follow outside changes (e.g. the list was reordered) without fighting what is being typed.
  if (Number(text) !== value && text.trim() !== "") setText(String(value));
  return (
    <div className="space-y-2">
      <label htmlFor={id} className={cn("block text-sm font-medium", hideLabel && "sr-only")}>
        {labelFor(name)}
      </label>
      <Input
        id={id}
        type="number"
        inputMode="decimal"
        step="any"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          const number = Number(event.target.value);
          if (event.target.value.trim() !== "" && Number.isFinite(number)) onChange(number);
        }}
        className="max-w-40"
      />
    </div>
  );
}

function BooleanField({ name, value, onChange }: Omit<FieldProps, "value"> & { value: boolean }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm font-medium">
      <input
        type="checkbox"
        checked={value}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 accent-primary"
      />
      {labelFor(name)}
    </label>
  );
}

function GroupField({
  name,
  value,
  template,
  onChange,
  onUploadingChange,
  hiddenKeys,
}: Omit<FieldProps, "value"> & { value: JsonObject }) {
  const visible = Object.keys(value).filter((key) => key !== "id" && !isFixed(key, value[key]));
  if (visible.length === 0) return null;
  return (
    <fieldset className="space-y-4 rounded-lg border bg-surface/40 p-4">
      <legend className="px-1 text-sm font-medium">{labelFor(name)}</legend>
      <ObjectFields
        value={value}
        template={template}
        onChange={onChange}
        onUploadingChange={onUploadingChange}
        hiddenKeys={hiddenKeys}
      />
    </fieldset>
  );
}

/** Every editable key of an object, in order. */
function ObjectFields({
  value,
  template,
  onChange,
  onUploadingChange,
  hiddenKeys,
}: {
  hiddenKeys?: readonly string[];
  value: JsonObject;
  template: Json | undefined;
  onChange: (value: JsonObject) => void;
  onUploadingChange: (uploading: boolean) => void;
}) {
  return (
    <div className="space-y-4">
      {Object.entries(value)
        .filter(([key]) => !hiddenKeys?.includes(key))
        .map(([key, child]) => (
          <Field
            key={key}
            name={key}
            value={child}
            template={isObject(template) ? template[key] : undefined}
            parent={value}
            onChange={(next) => onChange({ ...value, [key]: next })}
            onUploadingChange={onUploadingChange}
            hiddenKeys={hiddenInside(key, hiddenKeys)}
          />
        ))}
    </div>
  );
}

function ListField({
  name,
  value,
  template,
  onChange,
  onUploadingChange,
  hiddenKeys,
}: Omit<FieldProps, "value"> & { value: Json[] }) {
  const defaults = Array.isArray(template) && template.length > 0 ? template : value;
  const itemName = ITEM_LABELS[name] ?? "Élément";
  const isPrimitive = defaults.length === 0 || (!isObject(defaults[0]) && !Array.isArray(defaults[0]));
  const isNumbers = typeof defaults[0] === "number";

  const move = (index: number, offset: -1 | 1) => {
    const next = [...value];
    const [item] = next.splice(index, 1);
    next.splice(index + offset, 0, item);
    onChange(next);
  };
  const remove = (index: number) => onChange(value.filter((_, i) => i !== index));
  const add = () => {
    const model = itemTemplate(defaults, value.length);
    onChange([...value, model === undefined ? (isNumbers ? 0 : "") : blank(model)]);
  };

  const controls = (index: number, title: string) => (
    <div className="flex shrink-0 items-center gap-0.5">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        disabled={index === 0}
        onClick={() => move(index, -1)}
        aria-label={`Monter « ${title} »`}
      >
        <ArrowUpIcon aria-hidden />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        disabled={index === value.length - 1}
        onClick={() => move(index, 1)}
        aria-label={`Descendre « ${title} »`}
      >
        <ArrowDownIcon aria-hidden />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        onClick={() => remove(index)}
        aria-label={`Supprimer « ${title} »`}
      >
        <Trash2Icon aria-hidden />
      </Button>
    </div>
  );

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">{labelFor(name)}</p>
      {value.length === 0 && <p className="text-sm text-muted-foreground">Aucun élément.</p>}

      {isPrimitive ? (
        <ul className="space-y-2">
          {value.map((item, index) => (
            <li key={index} className="flex items-end gap-2">
              <div className="min-w-0 flex-1">
                <Field
                  name={name}
                  value={item}
                  template={undefined}
                  onChange={(next) => onChange(value.map((current, i) => (i === index ? next : current)))}
                  onUploadingChange={onUploadingChange}
                  hideLabel
                />
              </div>
              {controls(index, `${itemName} ${index + 1}`)}
            </li>
          ))}
        </ul>
      ) : (
        <ul className="space-y-2">
          {value.map((item, index) => {
            const title = itemTitle(name, item, index);
            const itemDefaults = itemTemplate(defaults, index);
            return (
              <li key={isObject(item) && typeof item.id === "string" ? item.id : index}>
                <details className="group rounded-lg border bg-surface/40">
                  <summary className="flex cursor-pointer list-none items-center gap-2 p-2 pl-3 [&::-webkit-details-marker]:hidden">
                    <ChevronRightIcon
                      aria-hidden
                      className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90"
                    />
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">{title}</span>
                    {controls(index, title)}
                  </summary>
                  <div className="border-t p-4">
                    {isMediaAsset(item) ? (
                      <Field
                        name={name}
                        value={item}
                        template={itemDefaults}
                        onChange={(next) => onChange(value.map((current, i) => (i === index ? next : current)))}
                        onUploadingChange={onUploadingChange}
                        hideLabel
                      />
                    ) : isObject(item) ? (
                      <ObjectFields
                        value={item}
                        template={itemDefaults}
                        onChange={(next) => onChange(value.map((current, i) => (i === index ? next : current)))}
                        onUploadingChange={onUploadingChange}
                        hiddenKeys={hiddenKeys}
                      />
                    ) : null}
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      )}

      <Button type="button" variant="secondary" size="sm" onClick={add}>
        <PlusIcon aria-hidden />
        Ajouter {itemName.toLowerCase()}
      </Button>
    </div>
  );
}

/** Shared upload state for image and video fields. */
function useUpload(onUploaded: (url: string) => void, onUploadingChange: (uploading: boolean) => void) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string>();

  async function upload(file: File) {
    setUploading(true);
    onUploadingChange(true);
    setError(undefined);
    try {
      onUploaded((await uploadFile(file)).url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "L'envoi a échoué.");
    } finally {
      setUploading(false);
      onUploadingChange(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return { inputRef, uploading, error, upload };
}

function MediaField({
  name,
  value,
  onChange,
  onUploadingChange,
  hideLabel,
}: Omit<FieldProps, "value"> & { value: { src: string; alt: string } }) {
  const altId = useId();
  const { inputRef, uploading, error, upload } = useUpload(
    (url) => onChange({ ...value, src: url }),
    onUploadingChange,
  );

  return (
    <div className="space-y-3">
      {!hideLabel && <p className="text-sm font-medium">{labelFor(name)}</p>}
      <div className="flex items-center gap-4">
        <div className="relative grid aspect-[4/5] w-24 shrink-0 place-items-center overflow-hidden rounded-lg border bg-surface bg-stripes">
          {value.src ? (
            <img src={value.src} alt="" className="absolute inset-0 size-full object-cover" />
          ) : (
            <ImageUpIcon aria-hidden className="size-5 text-muted-foreground" />
          )}
          {uploading && (
            <div className="absolute inset-0 grid place-items-center bg-black/60">
              <LoaderCircleIcon aria-hidden className="size-5 animate-spin" />
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            {uploading ? "Envoi…" : value.src ? "Remplacer" : "Choisir une image"}
          </Button>
          {value.src && !uploading && (
            <Button type="button" variant="ghost" size="sm" onClick={() => onChange({ ...value, src: "" })}>
              <XIcon aria-hidden />
              Retirer
            </Button>
          )}
        </div>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="space-y-2">
        <label htmlFor={altId} className="block text-xs text-muted-foreground">
          Description de l&apos;image (lue par les lecteurs d&apos;écran et Google)
        </label>
        <Input id={altId} value={value.alt} onChange={(event) => onChange({ ...value, alt: event.target.value })} />
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void upload(file);
        }}
      />
    </div>
  );
}

function VideoField({ name, value, onChange, onUploadingChange }: Omit<FieldProps, "value"> & { value: string }) {
  const urlId = useId();
  const { inputRef, uploading, error, upload } = useUpload(onChange, onUploadingChange);

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">{labelFor(name)}</p>
      <div className="flex items-center gap-4">
        <div className="relative grid aspect-video w-40 shrink-0 place-items-center overflow-hidden rounded-lg border bg-surface bg-stripes">
          {value ? (
            <video
              key={value}
              src={value}
              muted
              playsInline
              preload="metadata"
              className="absolute inset-0 size-full object-cover"
            />
          ) : (
            <VideoIcon aria-hidden className="size-5 text-muted-foreground" />
          )}
          {uploading && (
            <div className="absolute inset-0 grid place-items-center bg-black/60">
              <LoaderCircleIcon aria-hidden className="size-5 animate-spin" />
            </div>
          )}
        </div>
        <div className="space-y-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            {uploading ? "Envoi en cours…" : value ? "Remplacer la vidéo" : "Choisir une vidéo"}
          </Button>
          <p className="text-xs text-muted-foreground">MP4 de préférence, 300 Mo maximum.</p>
        </div>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="space-y-2">
        <label htmlFor={urlId} className="block text-xs text-muted-foreground">
          Ou collez le lien de la vidéo
        </label>
        <Input id={urlId} value={value} onChange={(event) => onChange(event.target.value)} placeholder="https://…" />
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="video/mp4,video/webm,video/quicktime"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void upload(file);
        }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Editor                                                              */
/* ------------------------------------------------------------------ */

type Props = {
  sectionKey: string;
  /** Current content of the section (edited version, or the default). */
  initialValue: JsonObject;
  /** Default content, used as the model for new list items. */
  template: JsonObject;
  /** Top-level keys managed elsewhere (e.g. the sample projects). */
  hiddenKeys?: readonly string[];
};

export function ContentEditor({ sectionKey, initialValue, template, hiddenKeys }: Props) {
  const [value, setValue] = useState<JsonObject>(initialValue);
  const [savedJson, setSavedJson] = useState(() => JSON.stringify(initialValue));
  const [uploads, setUploads] = useState(0);
  const [state, save, pending] = useActionState<ContentFormState, string>(async (_state, json) => {
    const result = await saveSiteContent(sectionKey, json);
    if (!result.error) setSavedJson(json);
    return result;
  }, {});
  const json = JSON.stringify(value);
  const dirty = json !== savedJson;
  const trackUpload = (uploading: boolean) => setUploads((count) => count + (uploading ? 1 : -1));

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(() => save(json));
      }}
      className="space-y-6"
      noValidate
    >
      <Card className="gap-5">
        <ObjectFields
          value={value}
          template={template}
          onChange={setValue}
          onUploadingChange={trackUpload}
          hiddenKeys={hiddenKeys}
        />
      </Card>

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center justify-end gap-3 border-t bg-background/90 px-4 py-3 backdrop-blur-md">
        <p role="status" className="mr-auto text-sm">
          {state.error ? (
            <span className="text-destructive">{state.error}</span>
          ) : uploads > 0 ? (
            <span className="text-muted-foreground">Envoi du fichier…</span>
          ) : dirty ? (
            <span className="text-muted-foreground">Modifications non enregistrées</span>
          ) : state.savedAt ? (
            <span className="text-muted-foreground">Enregistré, le site est à jour.</span>
          ) : null}
        </p>
        <Button asChild variant="ghost">
          <Link href="/admin/content">Retour</Link>
        </Button>
        <Button type="submit" disabled={pending || uploads > 0 || !dirty}>
          {pending ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </div>
    </form>
  );
}
