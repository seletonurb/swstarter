import log4js, { Configuration } from "log4js";

const log4jsConfig: Configuration = {
  appenders: {
    out: {
      type: "console",
      layout: { type: "basic" },
    },
    swstarter: {
      type: "file",
      layout: { type: "basic" },
      filename: "swstarter.log",
    },
  },
  categories: {
    default: {
      appenders: ["swstarter", "out"],
      level: "info",
    },
  },
};

log4js.configure(log4jsConfig);

const logger = log4js.getLogger("");
logger.level = "debug";

export default logger;
