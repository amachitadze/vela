import Link from "next/link"

export default function AppStoreButtons() {
  return (
    <div className="flex flex-col gap-4 sm:flex-col">
      {/* Google Play Button */}
      <Link href="https://play.google.com/store" target="_blank" rel="noopener noreferrer" className="inline-block">
        <svg xmlns="http://www.w3.org/2000/svg" width="135" height="40" viewBox="0 0 135 40" className="w-32 h-auto">
          <rect width="135" height="40" rx="5" fill="#000" />
          <g>
            {/* Google Play Logo */}
            <path
              d="M20.64,20.333 C20.64,19.333 20.76,18.333 20.28,17.453 L20.28,7.693 L29.16,16.573 C27.48,18.213 25.44,19.453 23.16,20.093 C22.32,20.333 21.48,20.333 20.64,20.333 Z"
              fill="#EA4335"
            />
            <path
              d="M33.72,20.333 C33.36,20.333 33,20.333 32.64,20.213 L29.16,16.573 L33.72,12.013 L33.72,20.333 Z"
              fill="#FBBC04"
            />
            <path
              d="M32.64,20.213 C30.36,19.573 28.32,18.333 26.64,16.573 L29.16,14.053 L32.64,17.533 C33,18.453 33,19.333 32.64,20.213 Z"
              fill="#34A853"
            />
            <path d="M13.8,7.693 L22.68,16.573 L20.28,18.973 L11.4,10.093 L13.8,7.693 Z" fill="#EA4335" />
            <path d="M20.28,7.693 L29.16,16.573 L26.64,19.093 L17.76,10.213 L20.28,7.693 Z" fill="#4285F4" />
            <path
              d="M11.4,10.093 L20.28,18.973 L20.28,20.333 C19.44,20.333 18.6,20.333 17.76,20.093 C15.48,19.453 13.44,18.213 11.76,16.573 L11.4,10.093 Z"
              fill="#34A853"
            />
            <path
              d="M11.4,23.093 L11.4,16.573 C13.08,18.213 15.12,19.453 17.4,20.093 C18.24,20.333 19.08,20.333 19.92,20.333 L19.92,23.093 L11.4,23.093 Z"
              fill="#FBBC04"
            />
            <path
              d="M33.72,23.093 L19.92,23.093 L19.92,20.333 C20.76,20.333 21.6,20.333 22.44,20.093 C24.72,19.453 26.76,18.213 28.44,16.573 L33.72,21.853 L33.72,23.093 Z"
              fill="#EA4335"
            />
            <path
              d="M33.72,21.853 L28.44,16.573 C30.12,14.933 31.32,12.813 31.92,10.453 C32.16,9.613 32.16,8.773 32.16,7.933 L33.72,7.933 L33.72,21.853 Z"
              fill="#34A853"
            />
            <path
              d="M10.92,7.933 L19.92,7.933 L19.92,20.333 C19.08,20.333 18.24,20.333 17.4,20.093 C15.12,19.453 13.08,18.213 11.4,16.573 L10.92,7.933 Z"
              fill="#4285F4"
            />
            <path
              d="M33.72,7.933 L33.72,12.013 L29.16,16.573 L26.64,14.053 L31.92,8.773 C32.52,8.533 33.12,8.173 33.72,7.933 Z"
              fill="#EA4335"
            />
            <path
              d="M32.16,7.933 C32.16,8.773 32.16,9.613 31.92,10.453 C31.32,12.813 30.12,14.933 28.44,16.573 L26.64,14.773 L31.92,9.493 C32.04,8.973 32.16,8.453 32.16,7.933 Z"
              fill="#FBBC04"
            />
          </g>

          {/* Text elements with proper positioning */}
          <text x="47" y="15" fill="#FFFFFF" fontSize="9" fontFamily="Arial, sans-serif" textAnchor="start">
            GET IT ON
          </text>
          <text
            x="47"
            y="32"
            fill="#FFFFFF"
            fontSize="15"
            fontWeight="bold"
            fontFamily="Arial, sans-serif"
            textAnchor="start"
          >
            Google Play
          </text>
        </svg>
      </Link>

      {/* App Store Button */}
      <Link href="https://apps.apple.com" target="_blank" rel="noopener noreferrer" className="inline-block">
        <svg xmlns="http://www.w3.org/2000/svg" width="135" height="40" viewBox="0 0 135 40" className="w-32 h-auto">
          <rect width="135" height="40" rx="5" fill="#000" />
          <path
            d="M30.128,19.784 C30.099,16.561 32.767,14.9 32.889,14.823 C31.378,12.571 29.009,12.243 28.188,12.216 C26.218,12.011 24.318,13.41 23.318,13.41 C22.291,13.41 20.768,12.242 19.108,12.278 C16.96,12.314 14.96,13.57 13.868,15.507 C11.611,19.437 13.297,25.282 15.449,28.438 C16.538,29.993 17.793,31.729 19.449,31.662 C21.064,31.588 21.691,30.625 23.658,30.625 C25.599,30.625 26.188,31.662 27.879,31.625 C29.621,31.588 30.698,30.058 31.748,28.491 C33.028,26.733 33.538,24.991 33.568,24.892 C33.528,24.878 30.161,23.657 30.128,19.784 Z"
            fill="#FFFFFF"
          />
          <path
            d="M27.039,10.663 C27.908,9.597 28.508,8.104 28.338,6.583 C27.048,6.636 25.458,7.421 24.558,8.457 C23.758,9.371 23.038,10.916 23.238,12.383 C24.688,12.477 26.128,11.703 27.039,10.663 Z"
            fill="#FFFFFF"
          />
          <text x="47" y="15" fill="#FFFFFF" fontSize="9" fontFamily="Arial, sans-serif">
            Download on the
          </text>
          <text x="47" y="35" fill="#FFFFFF" fontSize="15" fontWeight="bold" fontFamily="Arial, sans-serif">
            App Store
          </text>
        </svg>
      </Link>
    </div>
  )
}
