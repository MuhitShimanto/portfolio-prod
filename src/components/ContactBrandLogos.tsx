import type { SVGProps } from "react";

/**
 * Official WhatsApp brand badge (canonical #25D366 circle/bubble with white speech-bubble outline & handset).
 */
export function WhatsAppLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <circle cx="24" cy="24" r="24" fill="#25D366" />
      <path
        fill="#FFFFFF"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M24.004 10.5c-7.444 0-13.5 6.056-13.5 13.5 0 2.546.707 4.926 1.938 6.956L10.5 37.5l6.736-1.889a13.437 13.437 0 0 0 6.768 1.889c7.444 0 13.5-6.056 13.5-13.5s-6.056-13.5-13.5-13.5Zm0 24.47c-2.164 0-4.274-.62-6.08-1.787l-.43-.277-4.016 1.127 1.148-3.917-.295-.448a10.903 10.903 0 0 1-1.797-6.068c0-6.048 4.922-10.97 10.97-10.97 6.048 0 10.97 4.922 10.97 10.97 0 6.048-4.922 10.97-10.97 10.97Zm6.017-8.215c-.33-.165-1.95-.962-2.253-1.072-.302-.11-.522-.165-.742.165-.22.33-.852 1.072-1.045 1.292-.192.22-.385.247-.715.082-.33-.165-1.392-.513-2.652-1.637-.98-.875-1.642-1.955-1.835-2.285-.192-.33-.02-.508.145-.672.148-.148.33-.385.495-.578.165-.192.22-.33.33-.55.11-.22.055-.412-.027-.577-.083-.165-.743-1.788-1.018-2.448-.268-.644-.54-.557-.742-.567l-.633-.011c-.22 0-.577.082-.88.412-.302.33-1.155 1.128-1.155 2.75 0 1.623 1.183 3.19 1.348 3.41.165.22 2.327 3.553 5.638 4.982.788.34 1.403.543 1.882.695.791.251 1.511.216 2.08.131.635-.095 1.95-.797 2.225-1.567.275-.77.275-1.43.192-1.567-.082-.138-.302-.22-.632-.385Z"
      />
    </svg>
  );
}

/**
 * Official Meta / Facebook Messenger brand logo with signature multi-stop gradient and white lightning bolt.
 */
export function MessengerLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <defs>
        <radialGradient
          id="messenger-brand-grad"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(13.5 41.5) rotate(-55) scale(45)"
        >
          <stop offset="0%" stopColor="#0099FF" />
          <stop offset="60%" stopColor="#A033FF" />
          <stop offset="90%" stopColor="#FF5280" />
          <stop offset="100%" stopColor="#FF7061" />
        </radialGradient>
      </defs>
      <path
        fill="url(#messenger-brand-grad)"
        d="M24 4C12.733 4 4 12.256 4 23.4c0 5.832 2.388 10.876 6.276 14.376.326.294.524.702.536 1.14l.11 3.568a1.6 1.6 0 0 0 2.248 1.414l3.982-1.758a1.606 1.606 0 0 1 1.072-.08A22.02 22.02 0 0 0 24 42.8c11.267 0 20-8.256 20-19.4S35.267 4 24 4Z"
      />
      <path
        fill="#FFFFFF"
        d="m11.98 29.068 5.878-9.328a3 3 0 0 1 4.336-.802l4.674 3.505a1.2 1.2 0 0 0 1.448-.005l6.312-4.79c.842-.639 1.94.37 1.374 1.268l-5.878 9.328a3 3 0 0 1-4.336.802l-4.674-3.505a1.2 1.2 0 0 0-1.448.005l-6.312 4.79c-.842.639-1.94-.37-1.374-1.268Z"
      />
    </svg>
  );
}

/**
 * Cobalt envelope badge matching the optical size and weight of the WhatsApp and Messenger logos.
 */
export function EmailLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <circle cx="24" cy="24" r="24" fill="#455CE9" />
      <rect
        x="11.5"
        y="15.5"
        width="25"
        height="17"
        rx="3"
        stroke="#FFFFFF"
        strokeWidth="2.4"
      />
      <path
        d="M12.5 17.5 22.63 25.1a2.3 2.3 0 0 0 2.74 0L35.5 17.5"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
