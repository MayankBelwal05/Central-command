const { getSecret } = require("./keyVault");

// internal in-memory config (singleton)
let cachedConfig = null;


// Load config from Azure Key Vault (ONLY ONCE)
const loadKeyVaultSecret = async () => {
  // If already loaded, return cached version
  if (cachedConfig) {
    return cachedConfig;
  }

  const config = {
    PORT: await getSecret("port") || 5000,
    MONGO_URI: await getSecret("mongo-uri"),

    EXPRESS_SESSION_SECRET: await getSecret("express-session-secret"),

    ZOHO_CLIENT_ID: await getSecret("zoho-client-id"),
    ZOHO_CLIENT_SECRET: await getSecret("zoho-client-secret"),
    ZOHO_REDIRECT_URI: await getSecret("zoho-redirect-uri"),

    GOOGLE_CLIENT_ID: await getSecret("google-client-id"),
    GOOGLE_CLIENT_SECRET: await getSecret("google-client-secret"),
    GOOGLE_REDIRECT_URI: await getSecret("google-redirect-uri"),

    DEFAULT_FRONTEND_URL: await getSecret("default-frontend-url"),
    ALLOWED_ORIGINS: (await getSecret("allowed-origins")),
  };

  // Cache it for reuse
  cachedConfig = config;
  return config;
};

// Get already-loaded config
const getConfig = () => {
  if (!cachedConfig) {
    throw new Error(
      "Config not loaded yet. Call loadConfig() in server startup first."
    );
  }
  return cachedConfig;
};


module.exports = { loadKeyVaultSecret, getConfig };