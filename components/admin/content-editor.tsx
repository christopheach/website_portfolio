"use client";

import { createContext, startTransition, useActionState, useContext, useId, useState } from "react";
import { ChevronRightIcon, PlusIcon, Trash2Icon, VideoIcon, XIcon } from "lucide-react";

import { saveSiteContent, type ContentFormState } from "@/app/admin/actions";
import { blank, isFixed, isMediaAsset, isObject, itemTemplate } from "@/lib/content-shape";
import { cn } from "@/lib/utils";
import { getVideoEmbed } from "@/lib/video-embed";
import { FieldError, SaveBar, Switch, TextArea } from "@/components/admin/form";
import { DragHandle, moved, MoveButtons, useSortable } from "@/components/admin/sortable";
import { Thumb } from "@/components/admin/ui";
import { DROP_BOX, useUpload, VIDEO_ACCEPT } from "@/components/admin/upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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
  timezone: "Fuseau horaire, affiché à côté du calendrier",
  unavailableWeekdays: "Jours fermés",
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
};

/** What the main list of a section holds: its heading and the name of one item. */
const SECTION_ITEMS: Record<string, { label: string; item: string; add: string }> = {
  clients: { label: "Clients", item: "Client", add: "Ajouter un client" },
  featured: { label: "Vidéos", item: "Vidéo", add: "Ajouter une vidéo" },
  services: { label: "Services", item: "Service", add: "Ajouter un service" },
  faq: { label: "Questions", item: "Question", add: "Ajouter une question" },
};
const SectionContext = createContext("");

/** Text of the "add" button, per list. */
const ADD_LABELS: Record<string, string> = {
  steps: "Ajouter une étape",
  features: "Ajouter une ligne",
  titleLines: "Ajouter une ligne",
  assets: "Ajouter une image",
};

/** Pages offered while typing a link. */
const SITE_PAGES = [
  ["/", "Accueil"],
  ["/projets", "Projets"],
  ["/a-propos", "À propos"],
  ["/a-propos#services", "Services"],
  ["/journal", "Journal"],
  ["/contact", "Contact"],
  ["/contact#faq", "Questions fréquentes"],
];

/** Text fields shown as multi-line boxes. */
const LONG_KEYS = new Set(["description", "answer", "quote", "mailBody", "paragraphs", "story", "statement", "journalIntro", "text", "successText", "errorText"]);

function labelFor(key: string) {
  return LABELS[key] ?? key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
}

/** Readable title of a list item: its title, name, question… */
function itemTitle(itemName: string, item: Json, index: number) {
  const fallback = `${itemName} ${index + 1}`;
  if (!isObject(item)) return fallback;
  for (const key of ["title", "name", "question", "label", "eyebrow"]) {
    const value = item[key];
    if (typeof value === "string" && value.trim()) return value;
  }
  return fallback;
}

/** Picture of a list item (e.g. a client logo), to recognise it while closed. undefined = this list has none. */
function itemPicture(item: Json) {
  if (isMediaAsset(item)) return item.src;
  if (!isObject(item)) return undefined;
  return Object.values(item).find((value) => isMediaAsset(value))?.src;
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
  /** Groups start closed (long sections). */
  collapsed?: boolean;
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
  if (name === "unavailableWeekdays" && Array.isArray(value)) return <WeekdaysField {...props} value={value} />;
  if (Array.isArray(value)) return <ListField {...props} value={value} />;
  if (isMediaAsset(value)) return <MediaField {...props} value={value} />;
  if (isObject(value)) return <GroupField {...props} value={value} />;
  return null;
}

const LABEL = "caps block text-[0.6875rem]";

function TextField({ name, value, onChange, hideLabel }: Omit<FieldProps, "value"> & { value: string }) {
  const id = useId();
  const long = LONG_KEYS.has(name) || value.length > 80 || value.includes("\n");
  const isLink = name === "href";
  return (
    <div className="space-y-2.5">
      <label htmlFor={id} className={cn(LABEL, hideLabel && "sr-only")}>
        {labelFor(name)}
      </label>
      {long ? (
        <TextArea
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={Math.min(10, Math.max(3, Math.ceil(value.length / 70) + value.split("\n").length - 1))}
        />
      ) : (
        <Input id={id} value={value} onChange={(event) => onChange(event.target.value)} list={isLink ? `${id}-pages` : undefined} />
      )}
      {isLink && (
        <>
          <datalist id={`${id}-pages`}>
            {SITE_PAGES.map(([href, label]) => (
              <option key={href} value={href} label={label} />
            ))}
          </datalist>
          <p className="text-sm text-mute">Une page du site (par exemple /contact) ou une adresse complète (https://…).</p>
        </>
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
    <div className="space-y-2.5">
      <label htmlFor={id} className={cn(LABEL, hideLabel && "sr-only")}>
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
  return <Switch checked={value} onChange={(event) => onChange(event.target.checked)} label={labelFor(name)} />;
}

/** Stored as day numbers (0 = Sunday), picked by name. */
const WEEKDAYS = [
  [1, "Lun"],
  [2, "Mar"],
  [3, "Mer"],
  [4, "Jeu"],
  [5, "Ven"],
  [6, "Sam"],
  [0, "Dim"],
] as const;

function WeekdaysField({ name, value, onChange }: Omit<FieldProps, "value"> & { value: Json[] }) {
  return (
    <fieldset>
      <legend className={cn(LABEL, "mb-2.5")}>{labelFor(name)}</legend>
      <div className="flex flex-wrap gap-1">
        {WEEKDAYS.map(([day, label]) => {
          const closed = value.includes(day);
          return (
            <Button
              key={day}
              type="button"
              variant={closed ? "default" : "outline"}
              size="lg"
              className="px-3"
              aria-pressed={closed}
              onClick={() => onChange(closed ? value.filter((other) => other !== day) : [...value, day])}
            >
              {label}
            </Button>
          );
        })}
      </div>
      <p className="mt-2.5 text-sm text-mute">Les jours remplis en clair ne peuvent pas être réservés.</p>
    </fieldset>
  );
}

function GroupField({
  name,
  value,
  template,
  onChange,
  onUploadingChange,
  hiddenKeys,
  collapsed,
}: Omit<FieldProps, "value"> & { value: JsonObject }) {
  const visible = Object.keys(value).filter((key) => key !== "id" && !isFixed(key, value[key]) && !hiddenKeys?.includes(key));
  // Read once: afterwards the browser remembers whether the group is open.
  const [open] = useState(!collapsed);
  if (visible.length === 0) return null;
  return (
    <details open={open} className="group/fold border border-line">
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 transition-colors hover:bg-panel [&::-webkit-details-marker]:hidden">
        <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-mute transition-transform group-open/fold:rotate-90" />
        <span className="display text-2xl">{labelFor(name)}</span>
      </summary>
      <div className="border-t border-line p-4 tab:p-6">
        <ObjectFields
          value={value}
          template={template}
          onChange={onChange}
          onUploadingChange={onUploadingChange}
          hiddenKeys={hiddenKeys}
        />
      </div>
    </details>
  );
}

/** Every editable key of an object, in order. */
function ObjectFields({
  value,
  template,
  onChange,
  onUploadingChange,
  hiddenKeys,
  collapsed,
}: {
  hiddenKeys?: readonly string[];
  collapsed?: boolean;
  value: JsonObject;
  template: Json | undefined;
  onChange: (value: JsonObject) => void;
  onUploadingChange: (uploading: boolean) => void;
}) {
  return (
    <div className="space-y-6">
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
            collapsed={collapsed}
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
  const sectionKey = useContext(SectionContext);
  const names = name === "items" ? SECTION_ITEMS[sectionKey] : undefined;
  const itemName = names?.item ?? ITEM_LABELS[name] ?? "Élément";
  const isPrimitive = defaults.length === 0 || (!isObject(defaults[0]) && !Array.isArray(defaults[0]));
  const isNumbers = typeof defaults[0] === "number";

  const move = (from: number, to: number) => onChange(moved(value, from, to));
  const sort = useSortable(move);
  const remove = (index: number) => onChange(value.filter((_, i) => i !== index));
  const add = () => {
    const model = itemTemplate(defaults, value.length);
    onChange([...value, model === undefined ? (isNumbers ? 0 : "") : blank(model)]);
  };

  const controls = (index: number, title: string) => (
    <div className="flex shrink-0 items-center">
      <MoveButtons index={index} count={value.length} title={title} onMove={move} />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="hover:text-destructive"
        onClick={() => remove(index)}
        aria-label={`Supprimer « ${title} »`}
        title="Supprimer"
      >
        <Trash2Icon aria-hidden />
      </Button>
    </div>
  );

  return (
    <div className="space-y-2.5">
      <p className={LABEL}>{names?.label ?? labelFor(name)}</p>
      {value.length === 0 && <p className="text-sm text-mute">Aucun élément.</p>}

      {isPrimitive ? (
        <ul className="space-y-2">
          {value.map((item, index) => (
            <li key={index} {...sort.row(index)} className="flex items-start gap-1 data-dragged:opacity-40 data-over:bg-accent max-tab:flex-wrap max-tab:justify-end">
              <div className="min-w-0 flex-1 max-tab:basis-full">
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
        <ul className="border-t border-line">
          {value.map((item, index) => {
            const title = itemTitle(itemName, item, index);
            const itemDefaults = itemTemplate(defaults, index);
            const picture = itemPicture(item);
            return (
              <li
                key={isObject(item) && typeof item.id === "string" ? item.id : index}
                {...sort.row(index)}
                className="relative border-b border-line transition-[background-color,opacity] data-dragged:opacity-40 data-over:bg-accent"
              >
                <details className="group">
                  {/* The buttons sit over the line, not inside <summary>, so that using them never opens it. */}
                  <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 py-2 pr-30 transition-colors hover:bg-panel pointer-fine:pl-10 [&::-webkit-details-marker]:hidden">
                    <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-mute transition-transform group-open:rotate-90" />
                    {picture !== undefined && <Thumb src={picture} contain={name === "items"} className="size-12 [&_img]:p-1" />}
                    <span className="min-w-0 flex-1 truncate">{title}</span>
                  </summary>
                  <div className="pt-4 pb-8 tab:pl-10">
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
                <div className="absolute top-4 left-0">
                  <DragHandle {...sort.handle(index)} />
                </div>
                <div className="absolute top-3.5 right-0">{controls(index, title)}</div>
              </li>
            );
          })}
        </ul>
      )}

      <Button type="button" variant="outline" onClick={add}>
        <PlusIcon aria-hidden />
        {names?.add ?? ADD_LABELS[name] ?? `Ajouter un ${itemName.toLowerCase()}`}
      </Button>
    </div>
  );
}

function MediaField({
  name,
  value,
  onChange,
  onUploadingChange,
  hideLabel,
}: Omit<FieldProps, "value"> & { value: { src: string; alt: string } }) {
  const altId = useId();
  const upload = useUpload({ onUploaded: ({ url }) => onChange({ ...value, src: url }), onUploadingChange });

  return (
    <div className="space-y-4">
      <div className="space-y-2.5">
        {!hideLabel && <p className={LABEL}>{labelFor(name)}</p>}
        <div {...upload.dropProps} className={cn("flex items-center gap-5 p-3", DROP_BOX)}>
          <Thumb src={value.src} contain={name === "logo"} className={name === "logo" ? "size-28" : "aspect-4/5 w-28"} />
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" disabled={upload.uploading} onClick={upload.pick}>
                {upload.status ?? (value.src ? "Remplacer" : "Choisir une image")}
              </Button>
              {value.src && !upload.uploading && (
                <Button type="button" variant="ghost" onClick={() => onChange({ ...value, src: "" })}>
                  <XIcon aria-hidden />
                  Retirer
                </Button>
              )}
            </div>
            <p className="text-sm text-mute">
              <span className="hidden pointer-fine:inline">Ou glissez l&apos;image ici. </span>20 Mo maximum.
            </p>
          </div>
        </div>
        <FieldError message={upload.error} />
      </div>
      <div className="space-y-2.5">
        <label htmlFor={altId} className={LABEL}>
          Ce que montre l&apos;image
        </label>
        <Input id={altId} value={value.alt} onChange={(event) => onChange({ ...value, alt: event.target.value })} />
        <p className="text-sm text-mute">Aide Google et les personnes malvoyantes.</p>
      </div>
      {upload.input}
    </div>
  );
}

function VideoField({ name, value, onChange, onUploadingChange }: Omit<FieldProps, "value"> & { value: string }) {
  const urlId = useId();
  const embed = getVideoEmbed(value);
  const youtube = embed?.kind === "iframe" && embed.provider === "youtube" ? embed : undefined;
  const upload = useUpload({ accept: VIDEO_ACCEPT, onUploaded: ({ url }) => onChange(url), onUploadingChange });

  return (
    <div className="space-y-4">
      <div className="space-y-2.5">
        <p className={LABEL}>{labelFor(name)}</p>
        <div {...upload.dropProps} className={cn("flex flex-wrap items-center gap-5 p-3", DROP_BOX)}>
          <div className="relative grid aspect-video w-48 shrink-0 place-items-center overflow-hidden bg-panel text-mute">
            {youtube ? (
              <img src={`https://i.ytimg.com/vi/${youtube.id}/hqdefault.jpg`} alt="" className="absolute inset-0 size-full object-cover" />
            ) : value ? (
              <video key={value} src={value} muted playsInline preload="metadata" className="absolute inset-0 size-full object-cover" />
            ) : (
              <VideoIcon aria-hidden className="size-5" />
            )}
          </div>
          <div className="space-y-3">
            <Button type="button" variant="outline" disabled={upload.uploading} onClick={upload.pick}>
              {upload.status ?? (value ? "Remplacer la vidéo" : "Choisir une vidéo")}
            </Button>
            <p className="text-sm text-mute">
              <span className="hidden pointer-fine:inline">Ou glissez-la ici. </span>MP4 de préférence, 300 Mo maximum.
            </p>
          </div>
        </div>
        <FieldError message={upload.error} />
      </div>
      <div className="space-y-2.5">
        <label htmlFor={urlId} className={LABEL}>
          Ou collez un lien YouTube
        </label>
        <Input id={urlId} value={value} onChange={(event) => onChange(event.target.value)} placeholder="https://youtube.com/watch?v=…" />
        <p className="text-sm text-mute">
          {youtube
            ? "Vidéo YouTube reconnue. Son image de couverture s'affiche sur le site et la vidéo se lit sur la page du projet."
            : "Lien YouTube (vidéo, Short ou youtu.be) ou fichier .mp4. Seul un fichier envoyé ici défile en fond, sans clic."}
        </p>
      </div>
      {upload.input}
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

  // Long sections (one group per page of the site) start closed.
  const collapsed = Object.values(initialValue).filter((child) => isObject(child) && !isMediaAsset(child)).length > 3;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(() => save(json));
      }}
      noValidate
    >
      <div className="gutter py-8 tab:py-12">
        <div className="mx-auto max-w-200">
          <SectionContext value={sectionKey}>
            <ObjectFields
              value={value}
              template={template}
              onChange={setValue}
              onUploadingChange={trackUpload}
              hiddenKeys={hiddenKeys}
              collapsed={collapsed}
            />
          </SectionContext>
        </div>
      </div>
      <SaveBar
        error={state.error}
        pending={pending}
        uploading={uploads > 0}
        dirty={dirty}
        saved={state.savedAt ? "Enregistré, le site est à jour." : undefined}
        back={{ href: "/admin/content", label: "Retour" }}
        label="Enregistrer"
        requireDirty
      />
    </form>
  );
}
