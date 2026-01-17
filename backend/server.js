require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { loadKeyVaultSecret } = require("./utils/vaultMappingConfig");
const session = require("express-session");
const { connetToTransactionsDb } = require("./dbConfig/connection");
const authRoutes = require('./routes/Auth');
const router = require("./routes");
const MongoStore = require("connect-mongo");
const { TRANSACTION_DB_NAME } = require("./utils/rbacStringConstants");

const startServer = async () => {
  // Load secrets from Key Vault first
  const config = await loadKeyVaultSecret();

  const app = express();
  const port = config.PORT;
  await connetToTransactionsDb();

  // Configure session middleware
  app.use(
    session({
      secret: config.EXPRESS_SESSION_SECRET,
      resave: false,
      saveUninitialized: true,
      store: MongoStore.create({
        mongoUrl: config.MONGO_URI,
        dbName: TRANSACTION_DB_NAME, // database name
        ttl: 24 * 60 * 60, // 1-day session expiration
      }),
      cookie: {
        httpOnly: true,
        secure: false,
        maxAge: 24 * 60 * 60 * 1000,
      },
    })
  );

  // Get allowed origins from environment variable
  const allowedOrigins = config.ALLOWED_ORIGINS ? config.ALLOWED_ORIGINS.split(",") : [];

  // CORS configuration
  const corsOptions = {
    origin: (origin, callback) => {
      if (allowedOrigins.indexOf(origin) !== -1 || !origin) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    exposedHeaders: ['Content-Disposition']
  };

  app.use(cors(corsOptions));
  app.use(express.json());

  app.use('/auth', authRoutes);

  // Centralized Routes
  app.use('/api', router);

  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
};

//  SINGLE ENTRY POINT
startServer().catch((err) => {
  console.error("❌ Failed to start server", err);
  process.exit(1);
});