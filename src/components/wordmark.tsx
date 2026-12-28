import Image from "next/image";
import type { Scene } from "@/lib/scenes";

export default function Wordmark({scene}:{scene:Scene["key"]}) {
  if (scene==="blade") return <Image className="brush-type" src="/art/type.webp" unoptimized width={1344} height={448} alt=""/>;
  if (scene==="titan") return (
    <svg className="stone-type" viewBox="0 0 650 113" fill="currentColor" focusable="false" aria-hidden>
      <defs>
        <linearGradient id="marble" x2="0" y2="1">
          <stop stopColor="currentColor"/><stop offset=".62" stopColor="currentColor"/>
          <stop offset="1" stopColor="var(--vein)"/>
        </linearGradient>
      </defs>
      <text x="0" y="99" textLength="647" lengthAdjust="spacingAndGlyphs" fontWeight="bold" fontSize="136" fill="url(#marble)">WENHAO</text>
    </svg>
  );
  // Custom letterforms, drawn on a 100-unit cap height.
  return (
    <svg className="wenhao-type" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 651 110" fill="currentColor" aria-hidden="true" focusable="false">
      <defs>
        <g id="wh-mast" transform="translate(24 5) skewX(-12)" fillRule="evenodd">
          <path d="M0 0H25V70L50 33V0H74V70L98 32V0H123V37L80 100H50V72L31 100H0Z" />
          <path d="M131 0H224L210 22H157V39H210L196 60H157V78H221L207 100H131Z" />
          <path d="M228 0H255L293 57V0H319V100H291L253 44V100H228Z"/>
          <path d="M330 0H357V38H397V0H424V100H397V61H357V100H330Z"/>
          <path d="M428 100L465 0H504L537 100H508L503 82H463L456 100ZM471 60H496L485 23Z" />
          <path d="M541 18L560 0H616L629 14V81L610 100H554L541 87ZM568 28V77H596L602 71V23H574Z" />
        </g>
        <clipPath id="wh-scan"><path d="M0 5H650V30H0ZM0 80H650V88H0ZM0 47H650V49H0Z"/></clipPath>
        <clipPath id="wh-noise"><path d="M0 36H650V42H0ZM0 62H650V74H0ZM0 93H650V99H0Z"/></clipPath>
      </defs>
      <use href="#wh-mast" className="type-shadow" x="-2.5" y="2.5" />
      <use href="#wh-mast" className="type-shadow-two" x="2" y="-1" />
      <use href="#wh-mast"/>
      {scene==="spider" && (
        <>
          <defs><pattern id="screen-dots" width="4" height="4" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="1.05" fill="#c91450" />
          </pattern></defs>
          <use href="#wh-mast" fill="url(#screen-dots)" opacity=".48"/>
        </>
      )}
      <g clipPath="url(#wh-scan)"><use href="#wh-mast" className="type-slice"/></g>
      <g clipPath="url(#wh-noise)"><use href="#wh-mast" className="type-slice-two"/></g>
    </svg>
  );
}
