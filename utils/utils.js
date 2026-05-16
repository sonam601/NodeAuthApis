export const CorsOriginsAllowed = () => {
  const allowedOrigin = [];

  Object.entries(process.env).forEach(([key, value]) => {
    if (key.includes("ORIGIN") && value) {
      allowedOrigin.push(value);
    }
  });

  return allowedOrigin;
};
