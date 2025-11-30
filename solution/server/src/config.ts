import process from "process";

type Config = {
  PORT: number | string;
  SWAPI_BASE_URL: string;
  NODE_ENV: string;
  ALLOWED_ORIGINS: string[];
};

const config: Config = {
  PORT: process.env.PORT || 8080,
  SWAPI_BASE_URL: process.env.SWAPI_BASE_URL || "https://swapi.tech/api",
  NODE_ENV: process.env.NODE_ENV || "development",
  ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS?.split(",").map((o) =>
    o.trim()
  ) || ["http://localhost:3000", "http://localhost:8080"],
};

export default config;
