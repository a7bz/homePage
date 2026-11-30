<template>
  <svg
    class="cover__svg"
    viewBox="0 0 1440 900"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="bg-base" x1="0" y1="0" x2="0.35" y2="1">
        <stop offset="0%" stop-color="#0a0c16" />
        <stop offset="55%" stop-color="#101427" />
        <stop offset="100%" stop-color="#0b0d18" />
      </linearGradient>

      <radialGradient id="glow-a" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#5b7bff" stop-opacity="0.55" />
        <stop offset="100%" stop-color="#5b7bff" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="glow-b" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#a06cff" stop-opacity="0.5" />
        <stop offset="100%" stop-color="#a06cff" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="glow-c" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#3f8cff" stop-opacity="0.32" />
        <stop offset="100%" stop-color="#3f8cff" stop-opacity="0" />
      </radialGradient>

      <filter id="soften" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="90" />
      </filter>

      <radialGradient id="floorglow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#6d8bff" stop-opacity="0.16" />
        <stop offset="100%" stop-color="#6d8bff" stop-opacity="0" />
      </radialGradient>
    </defs>

    <rect width="1440" height="900" fill="url(#bg-base)" />

    <g filter="url(#soften)">
      <circle cx="300" cy="180" r="420" fill="url(#glow-a)">
        <animate attributeName="cx" values="300;400;300" dur="26s" repeatCount="indefinite" />
        <animate attributeName="cy" values="180;260;180" dur="31s" repeatCount="indefinite" />
      </circle>
      <circle cx="1180" cy="420" r="460" fill="url(#glow-b)">
        <animate attributeName="cx" values="1180;1080;1180" dur="29s" repeatCount="indefinite" />
      </circle>
      <circle cx="740" cy="720" r="380" fill="url(#glow-c)">
        <animate attributeName="cy" values="720;640;720" dur="24s" repeatCount="indefinite" />
      </circle>
    </g>

    <ellipse cx="720" cy="900" rx="900" ry="220" fill="url(#floorglow)" />
  </svg>
</template>
