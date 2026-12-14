import nextVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = [
  ...nextVitals,
  {
    ignores: [
      ".next/**",
      "out/**",
      "build/**",
      "Website theme/**",
      "Ascent-Hour-Productions-Share/**",
    ],
  },
];

export default eslintConfig;
