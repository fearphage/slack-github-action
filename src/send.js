import Client from "./client.js";
import Config from "./config.js";
import SlackError from "./errors.js";
import Webhook from "./webhook.js";

/**
 * Orchestrate the action job happenings from inputs to logic to outputs.
 * @param {import("@actions/core")} core - GitHub Actions core utilities.
 * @throws if an error happens but might not cause the job to fail.
 */
export default async function send(core) {
  const config = new Config(core);
  try {
    await post(config);
    config.core.setOutput("time", Math.floor(Date.now() / 1000));
  } catch (/** @type {any} */ error) {
    config.core.setOutput("time", Math.floor(Date.now() / 1000));
    if (config.inputs.errors) {
      core.setFailed(error);
      throw new SlackError(core, error);
    }
  }
}

/**
 * Perform the posting action of this workflow with configured settings.
 * @param {Config} config
 */
async function post(config) {
  let Constructor;
  if (!!config.inputs.method) {
    Constructor = Client;
  }
  else if (!!config.inputs.webhook) {
    Constructor = Webhook;
  }
  // NOTE: This is impossible to reach. The config would have already thrown
  // an error with this configuration
  else {
    throw new SlackError(config.core, "No technique given to post content");
  }

  return new Constructor().post(config);
}
