"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

export function AppFooter() {
  const pathname = usePathname();
  if (pathname === "/login") return null;

  return (
    <footer className="app-footer">
      <div className="app-footer__inner">
        <div className="app-footer__brand">
          <Image
            className="app-footer__mark"
            src="/ashoka-emblem.jpeg"
            alt=""
            width={170}
            height={230}
            aria-hidden
          />
          <div>
            <strong>District Integrated Service Administrative</strong>
            <span>Purba Medinipur District · Government of West Bengal</span>
          </div>
        </div>
        <nav className="app-footer__nav" aria-label="Footer navigation">
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/modules/chhath-puja/dashboard">Chhath Puja</Link>
          <Link href="/modules/judicial-munsikhana/dashboard">
            Judicial Munsikhana
          </Link>
        </nav>
        <div className="app-footer__meta">
          <span>Secure district services portal</span>
          <span>© {new Date().getFullYear()} Purba Medinipur District</span>
        </div>
      </div>
    </footer>
  );
}
