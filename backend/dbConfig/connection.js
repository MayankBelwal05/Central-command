const mongoose = require("mongoose");
const { TRANSACTION_DB_NAME } = require("../utils/rbacStringConstants");
require('dotenv').config()
const { getConfig } = require("../utils/vaultMappingConfig");

const connetToTransactionsDb = async () => {
  try {
    const { MONGO_URI } = getConfig();
    const connect = await mongoose.connect(`${MONGO_URI}/${TRANSACTION_DB_NAME}`)
    if (connect) {
      console.log("Connected to MfTransactions DB");
    }
    else {
      throw new Error("MfTransactions DB connection failed")
    }
  } catch (error) {
    console.log("MfTransactions DB connection failed: ", error.message);
    process.exit(1);
  }
}

module.exports = { connetToTransactionsDb };