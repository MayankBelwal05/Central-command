const { DefaultAzureCredential } = require("@azure/identity");
const { SecretClient } = require("@azure/keyvault-secrets");

const KEYVAULT_NAME = process.env.KEYVAULT_NAME;

if (!KEYVAULT_NAME) { throw new Error("KEYVAULT_NAME is not set")}

const VAULT_URL = `https://${KEYVAULT_NAME}.vault.azure.net`;

const credential = new DefaultAzureCredential();
const client = new SecretClient(VAULT_URL, credential);

// In-memory cache
const cache = new Map();

const getSecret = async (secretName) => {
  if (cache.has(secretName)) {
    return cache.get(secretName);
  }

  const secret = await client.getSecret(secretName);
  cache.set(secretName, secret.value);

  return secret.value;
};

module.exports = { getSecret };
