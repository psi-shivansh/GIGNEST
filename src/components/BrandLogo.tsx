import React from "react";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  onClick?: () => void;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = "md", onClick }) => {
  const iconSize = size === "sm" ? "w-7 h-7" : size === "lg" ? "w-10 h-10" : "w-8 h-8";
  const textSize = size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl";

  const content = (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="10" fill="#0F766E" />
        {/* Rising bird silhouette */}
        <path
          d="M11 19.5C13.5 13.5 19.5 10.5 25.5 10.5C23.4 13.4 21.8 16.3 20.5 19.5C18.3 18.2 14.8 18.2 11 19.5Z"
          fill="#F59E0B"
        />
        <path
          d="M19 13.5C20.8 11.4 23.2 10.5 25.5 10.5C24.5 12.1 23.7 13.6 22.8 15.1"
          stroke="#FEF3C7"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        {/* Woven nest bowl arcs */}
        <path
          d="M8.5 21.5C11.2 25.6 24.8 25.6 27.5 21.5"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M11 25C14 27.6 22 27.6 25 25"
          stroke="#FCD34D"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>
      <span className={`font-display font-bold tracking-tight text-slate-900 ${textSize}`}>
        Gig<span className="text-amber-600">Nest</span>
      </span>
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-lg cursor-pointer"
      >
        {content}
      </button>
    );
  }

  return content;
};
