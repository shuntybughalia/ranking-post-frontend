"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { contentToEditorHtml, stripHtml } from "@/lib/content";
import { isValidSlug, slugify } from "@/lib/slug";
import type { Article, BlogCategory, FaqItem, PostStatus } from "@/lib/types";
import RichTextEditor from "@/app/admin/components/RichTextEditor";
import { apiFetch, getErrorMessage } from "@/lib/api-client";
import { INTERNAL_LINK_REQUIRED, hasInternalLink } from "@/lib/internal-links";
import { isSiteImagePath, MAX_AUTHOR_BIO_LENGTH, requiresAuthorBio, validateAuthorBio } from "@/lib/post-validation";
import { showToast } from "@/lib/toast";
import FaqEditor from "./FaqEditor";
import ImageUploadButton from "./ImageUploadButton";

const AUTOSAVE_KEY_PREFIX = "rankingpost-draft-";

interface PostFormProps {
  mode: "create" | "edit";
  article?: Article;
  authorName: string;
  redirectTo?: string;
}

function validateClientImage(image: string): string | null {
  if (!image.trim()) return "Featured image is required.";

  if (isSiteImagePath(image)) return null;

  try {
    const url = new URL(image);
    if (!["http:", "https:"].includes(url.protocol)) {
      return "Image URL must use http or https.";
    }
  } catch {
    return "Invalid image URL.";
  }

  return null;
}

export default function PostForm({
  mode,
  article,
  authorName,
  redirectTo = "/my-posts",
}: PostFormProps) {
  const router = useRouter();
  const autosaveTimer = useRef<number | null>(null);
  const submittingRef = useRef(false);

  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [autosaving, setAutosaving] = useState(false);
  const [error, setError] = useState("");
  const [title, setTitle] = useState(article?.title ?? "");
  const [slug, setSlug] = useState(article?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(article?.slug));
  const [excerpt, setExcerpt] = useState(article?.excerpt ?? "");
  const [authorBio, setAuthorBio] = useState(article?.authorBio ?? "");
  const [categoryId, setCategoryId] = useState(article?.categoryId ?? "");
  const [image, setImage] = useState(article?.image ?? "");
  const [tags, setTags] = useState(article?.tags.join(", ") ?? "");
  const [metaTitle, setMetaTitle] = useState(article?.metaTitle ?? "");
  const [metaDescription, setMetaDescription] = useState(
    article?.metaDescription ?? "",
  );
  const [faqs, setFaqs] = useState<FaqItem[]>(article?.faqs ?? []);
  const [imagePreviewFailed, setImagePreviewFailed] = useState(false);
  const [content, setContent] = useState(() =>
    contentToEditorHtml(article?.content ?? []),
  );

  const autosaveKey = `${AUTOSAVE_KEY_PREFIX}${mode}-${article?.id ?? "new"}`;
  const bioRequired = requiresAuthorBio(article?.status ?? "draft", article);

  // Load categories once; default to the first one when nothing is selected yet.
  useEffect(() => {
    apiFetch<{ categories?: BlogCategory[] }>("/api/categories")
      .then((data) => {
        const loaded = data.categories ?? [];
        setCategories(loaded);
        setCategoryId((current) => current || loaded[0]?.id || "");
      })
      .catch(() => setError("Failed to load categories."));
  }, []);

  // Drafts live in localStorage, which only exists after hydration.
  useEffect(() => {
    if (mode !== "create") return;
    const saved = localStorage.getItem(autosaveKey);
    if (!saved) return;

    try {
      const draft = JSON.parse(saved);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from browser storage
      setTitle(draft.title ?? "");
      setSlug(draft.slug ?? "");
      setSlugEdited(Boolean(draft.slugEdited));
      setExcerpt(draft.excerpt ?? "");
      setAuthorBio(typeof draft.authorBio === "string" ? draft.authorBio : "");
      setCategoryId(draft.categoryId ?? "");
      setImage(draft.image ?? "");
      setTags(draft.tags ?? "");
      setMetaTitle(draft.metaTitle ?? "");
      setMetaDescription(draft.metaDescription ?? "");
      setFaqs(Array.isArray(draft.faqs) ? draft.faqs : []);
      setContent(draft.content ?? "");
    } catch {
      localStorage.removeItem(autosaveKey);
    }
  }, [autosaveKey, mode]);

  const draftPayload = useMemo(
    () => ({
      title,
      slug,
      slugEdited,
      excerpt,
      authorBio,
      categoryId,
      image,
      tags,
      metaTitle,
      metaDescription,
      faqs,
      content,
    }),
    [
      title,
      slug,
      slugEdited,
      excerpt,
      authorBio,
      categoryId,
      image,
      tags,
      metaTitle,
      metaDescription,
      faqs,
      content,
    ],
  );

  useEffect(() => {
    if (mode !== "create") return;

    if (autosaveTimer.current) {
      window.clearTimeout(autosaveTimer.current);
    }

    autosaveTimer.current = window.setTimeout(() => {
      setAutosaving(true);
      localStorage.setItem(autosaveKey, JSON.stringify(draftPayload));
      window.setTimeout(() => setAutosaving(false), 600);
    }, 1200);

    return () => {
      if (autosaveTimer.current) {
        window.clearTimeout(autosaveTimer.current);
      }
    };
  }, [autosaveKey, draftPayload, mode]);

  function handleTitleChange(value: string) {
    setTitle(value);
    if (!slugEdited) {
      setSlug(slugify(value));
    }
  }

  function handleImageChange(value: string) {
    setImage(value.trim());
    setImagePreviewFailed(false);
  }

  async function submitPost(nextStatus: PostStatus) {
    // A ref, not `loading`: a fast double click fires twice before React re-renders.
    if (submittingRef.current) return;
    setError("");

    if (!title.trim() || !excerpt.trim() || !stripHtml(content)) {
      setError("Title, excerpt, and content are required.");
      return;
    }

    if (!categoryId) {
      setError("Category is required.");
      return;
    }

    if (!slug.trim() || !isValidSlug(slug.trim())) {
      setError("Slug must contain only lowercase letters, numbers, and hyphens.");
      return;
    }

    const bioError = validateAuthorBio(authorBio, requiresAuthorBio(nextStatus, article));
    if (bioError) {
      setError(bioError);
      return;
    }

    const imageError = validateClientImage(image);
    if (imageError) {
      setError(imageError);
      return;
    }

    if (nextStatus !== "draft" && !hasInternalLink(content)) {
      setError(INTERNAL_LINK_REQUIRED);
      return;
    }

    submittingRef.current = true;
    setLoading(true);

    const payload = {
      title,
      slug,
      excerpt,
      authorBio,
      content,
      categoryId,
      image,
      tags,
      metaTitle: metaTitle || title,
      metaDescription: metaDescription || excerpt,
      faqs,
      status: mode === "create" ? "draft" : undefined,
    };

    try {
      const url =
        mode === "create" ? "/api/posts" : `/api/posts/${article!.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      await apiFetch(url, {
        method,
        json: payload,
      });

      if (mode === "create") {
        // The form stays mounted behind the thank-you dialog, so stop a queued autosave too.
        if (autosaveTimer.current) window.clearTimeout(autosaveTimer.current);
        localStorage.removeItem(autosaveKey);
      }

      showToast(mode === "create" ? "Draft saved successfully." : "Changes saved.", "success");
      // Stay locked while navigating away so the saved post can't be sent again.
      router.push(redirectTo);
    } catch (error) {
      submittingRef.current = false;
      setError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void submitPost(article?.status ?? "draft");
  }

  return (
    <>
      {error && (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {autosaving && (
        <p className="mb-4 text-sm text-muted">Auto-saving draft...</p>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(17rem,0.44fr)]">
          <section aria-labelledby="post-content-heading" className="flex min-w-0 flex-col gap-6 rounded-2xl border border-border bg-white p-4 shadow-sm sm:p-6">
            <h3 id="post-content-heading" className="text-lg font-bold text-navy">Post content</h3>
              <div>
                <label htmlFor="title" className="mb-1.5 block text-sm font-medium text-navy">
                  Blog Title *
                </label>
                <input
                  id="title"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  required
                  placeholder="Enter your blog title"
                  className="w-full rounded-lg border border-border px-4 py-2.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
                />
              </div>

              <div>
                <label htmlFor="excerpt" className="mb-1.5 block text-sm font-medium text-navy">
                  Short Description / Excerpt *
                </label>
                <textarea
                  id="excerpt"
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  required
                  rows={3}
                  placeholder="Brief summary for cards and SEO"
                  className="w-full rounded-lg border border-border px-4 py-2.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
                />
              </div>

              <div className="flex flex-1 flex-col">
                <label className="mb-1.5 block text-sm font-medium text-navy">
                  Content *
                </label>
                <div className="post-editor-fill flex flex-1 flex-col">
                  <RichTextEditor value={content} onChange={setContent} />
                </div>
                <p className="mt-2 text-xs text-muted">
                  Include at least one internal link to another RankingPost page (select text, click the
                  link button, and enter a URL like /blog/your-post).
                </p>
              </div>

              <div>
                <p className="mb-1.5 block text-sm font-medium text-navy">FAQs</p>
                <p className="mb-3 text-xs text-muted">
                  Optional. Shown as an accordion at the end of the post.
                </p>
                <FaqEditor value={faqs} onChange={setFaqs} />
              </div>
          </section>

          <aside className="min-w-0 space-y-5" aria-label="Post settings">
            <section aria-labelledby="post-guidelines-heading" className="recent-posts-backdrop rounded-xl border border-gold/25 px-4 py-3">
              <h3 id="post-guidelines-heading" className="text-sm font-bold text-gold-light">Publishing guidelines</h3>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm leading-snug text-slate-200 marker:text-gold-light">
                <li>Submit original content.</li>
                <li>Add at least one internal link to another RankingPost page.</li>
                <li>Include a featured image and choose a relevant category.</li>
              </ul>
            </section>
            <section aria-labelledby="post-media-heading" className="space-y-4 rounded-2xl border border-border bg-white p-4 shadow-sm sm:p-5">
              <h3 id="post-media-heading" className="font-bold text-navy">Media &amp; details</h3>
              <div>
                <label htmlFor="image" className="mb-1.5 block text-sm font-medium text-navy">
                  Featured Image *
                </label>
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-3">
                    <input
                      id="image"
                      type={isSiteImagePath(image) ? "text" : "url"}
                      inputMode="url"
                      value={image.startsWith("data:") ? "" : image}
                      onChange={(e) => handleImageChange(e.target.value)}
                      placeholder="https://example.com/image.jpg"
                      className="w-full rounded-lg border border-border px-4 py-2.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
                    />
                    <ImageUploadButton onUploaded={handleImageChange} disabled={loading} />
                  </div>
                  <p className="text-xs text-muted">
                    Upload a JPEG, PNG, WebP or GIF (up to 4 MB), or paste a direct link to one.
                  </p>
                  {image && !imagePreviewFailed && (
                    // Preview is a pasted URL from any host, so next/image can't optimise it.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={image}
                      alt="Featured preview"
                      onError={() => setImagePreviewFailed(true)}
                      className="max-h-80 w-full rounded-lg bg-slate-100 object-contain"
                    />
                  )}
                  {image && imagePreviewFailed && (
                    <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                      Couldn&apos;t load an image from this URL. Check that it links directly to an image.
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-4">
                <div>
                  <label htmlFor="categoryId" className="mb-1.5 block text-sm font-medium text-navy">
                    Category *
                  </label>
                  <select
                    id="categoryId"
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    required
                    className="w-full rounded-lg border border-border px-4 py-2.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
                  >
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="author" className="mb-1.5 block text-sm font-medium text-navy">
                    Author
                  </label>
                  <input
                    id="author"
                    value={authorName}
                    readOnly
                    className="w-full rounded-lg border border-border bg-slate-50 px-4 py-2.5 text-sm text-muted"
                  />
                </div>
                <div>
                  <label htmlFor="author-bio" className="mb-1.5 block text-sm font-medium text-navy">
                    Author Bio {bioRequired && "*"}
                  </label>
                  <p id="author-bio-help" className="mb-2 text-xs leading-relaxed text-muted">
                    Explain what qualifies you to write about this topic. If you used a product,
                    service or method, say what you tried and what you observed. This appears on
                    your published post. {bioRequired && "Required to publish. "}Use up to {MAX_AUTHOR_BIO_LENGTH} characters.
                  </p>
                  <textarea
                    id="author-bio"
                    name="authorBio"
                    aria-describedby="author-bio-help"
                    value={authorBio}
                    onChange={(event) => setAuthorBio(event.target.value)}
                    required={bioRequired}
                    maxLength={MAX_AUTHOR_BIO_LENGTH}
                    rows={5}
                    className="w-full rounded-lg border border-border px-4 py-2.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
                  />
                </div>
              </div>
            </section>
            <section aria-labelledby="post-seo-heading" className="recent-posts-backdrop space-y-4 rounded-2xl border border-gold/25 p-4 shadow-sm sm:p-5">
              <h3 id="post-seo-heading" className="font-bold text-gold-light">SEO &amp; publishing</h3>
              <div>
                <label htmlFor="slug" className="mb-1.5 block text-sm font-medium text-slate-100">
                  Slug *
                </label>
                <input
                  id="slug"
                  value={slug}
                  onChange={(e) => {
                    setSlugEdited(true);
                    setSlug(e.target.value);
                  }}
                  required
                  placeholder="seo-friendly-url"
                  className="w-full rounded-lg border border-border bg-white text-ink px-4 py-2.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
                />
              </div>

              <div>
                <label htmlFor="tags" className="mb-1.5 block text-sm font-medium text-slate-100">
                  Tags
                </label>
                <input
                  id="tags"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="seo, marketing, guest-posting"
                  className="w-full rounded-lg border border-border bg-white text-ink px-4 py-2.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
                />
              </div>

              <div className="grid gap-6">
                <div>
                  <label htmlFor="metaTitle" className="mb-1.5 block text-sm font-medium text-slate-100">
                    Meta Title
                  </label>
                  <input
                    id="metaTitle"
                    value={metaTitle}
                    onChange={(e) => setMetaTitle(e.target.value)}
                    placeholder="Defaults to blog title"
                    className="w-full rounded-lg border border-border bg-white text-ink px-4 py-2.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
                  />
                </div>

              </div>

              <div className="grid gap-5">
                <div>
                  <label htmlFor="metaDescription" className="mb-1.5 block text-sm font-medium text-slate-100">
                    Meta Description
                  </label>
                  <textarea
                    id="metaDescription"
                    value={metaDescription}
                    onChange={(e) => setMetaDescription(e.target.value)}
                    rows={3}
                    placeholder="Defaults to excerpt"
                    className="w-full rounded-lg border border-border bg-white text-ink px-4 py-2.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
                  />
                </div>


              </div>
            </section>
          </aside>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg border border-border px-6 py-3 text-sm font-semibold text-navy hover:bg-slate-50 disabled:opacity-60"
          >
            {loading ? "Saving..." : mode === "edit" ? "Save changes" : "Save Draft"}
          </button>
          <Link
            href="/contact-us"
            className="rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-ink hover:opacity-90 disabled:opacity-60"
          >
            Contact admin to publish
          </Link>
          <Link
            href={redirectTo}
            className="rounded-lg border border-border px-6 py-3 text-sm font-medium text-muted hover:bg-slate-50"
          >
            Cancel
          </Link>
        </div>
      </form>
    </>
  );
}
