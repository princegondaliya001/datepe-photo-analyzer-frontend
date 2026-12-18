import type { SVGProps } from "react";

export function DatePeLogoIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <rect width="36" height="36" rx="10" fill="currentColor" fillOpacity="0.1" />
      <path
        d="M11 12.5C11 11.1193 12.1193 10 13.5 10H22.5C23.8807 10 25 11.1193 25 12.5V21.5C25 22.8807 23.8807 24 22.5 24H13.5C12.1193 24 11 22.8807 11 21.5V12.5Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M18 20.3C18 20.3 14.5 18.1 14.5 15.6C14.5 14.4 15.4 13.5 16.5 13.5C17.2 13.5 17.7 13.9 18 14.4C18.3 13.9 18.8 13.5 19.5 13.5C20.6 13.5 21.5 14.4 21.5 15.6C21.5 18.1 18 20.3 18 20.3Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function UploadFrameIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      <rect
        x="6"
        y="8"
        width="36"
        height="32"
        rx="8"
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="4 4"
      />
      <circle cx="18" cy="19" r="3" fill="currentColor" fillOpacity="0.25" />
      <path
        d="M12 33L20.5 24.5C21.3 23.7 22.6 23.7 23.4 24.5L28 29.1L31.1 26C31.9 25.2 33.2 25.2 34 26L37 29"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
