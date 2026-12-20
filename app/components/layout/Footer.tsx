import Link from "next/link";
import BrandLogo from "@/app/components/layout/BrandLogo";
import CopyrightYear from "@/app/components/layout/CopyrightYear";
import { siteContainer } from "@/app/components/layout/siteContainer";
import { CONTACT_EMAIL } from "@/lib/site-url";

const footerColumns = [
  [
    { label: "Home", href: "/" },
    { label: "Blog", href: "/blog" },
    { label: "Services", href: "/services" },
    { label: "Publish an Article", href: "/contact-us" },
  ],
  [
    { label: "My Posts", href: "/my-posts" },
    { label: "Sign In", href: "/login" },
  ],
  [
    { label: "About Us", href: "/about-us" },
    { label: "Contact Us", href: "/contact-us" },
    { label: "Sitemap", href: "/sitemap.xml" },
    { label: "Robots", href: "/robots.txt" },
  ],
];

export default function Footer() {
  return (
    <footer className="border-t border-brand/35 bg-cream text-[14px] leading-[21px] text-slate-600">
      <div className="py-[60px]">
        <div className={siteContainer}>
          <div className="-mx-3 flex flex-wrap">
            <div className="mb-6 w-full px-3 md:mb-0 md:w-1/4">
              <BrandLogo />
              <p className="mt-3 text-[14px] leading-[25.2px] text-slate-700">
                Expert SEO insights, guest posting guides, and digital marketing
                strategies to grow your traffic.
              </p>
              <div className="mt-3">
                <strong>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="text-[14px] font-bold text-slate-700 transition-colors hover:text-brand-strong"
                  >
                    {CONTACT_EMAIL}
                  </a>
                </strong>
              </div>
            </div>

            {footerColumns.map((column, index) => (
              <div key={index} className="mb-4 w-1/2 px-3 md:mb-0 md:w-1/4">
                <ul>
                  {column.map((link) => (
                    <li key={link.href} className="mb-[10px]">
                      <Link
                        href={link.href}
                        className="text-[14px] text-slate-600 transition-colors hover:text-brand-strong"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-navy py-[10px] text-slate-200">
        <div className={siteContainer}>
          <p className="mb-0 text-center">
            © <CopyrightYear /> RANKINGPOST.com
          </p>
        </div>
      </div>
    </footer>
  );
}
