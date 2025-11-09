import { fileSearchTool, webSearchTool, Agent, Runner, withTrace } from "@openai/agents";
import { OpenAI } from "openai";

//OpenAI client
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// tools
const fileSearch = fileSearchTool([
  "vs_6906c12448348191943a7550ae27e38a"
]);

const webSearchPreview = webSearchTool({
  userLocation: {
    type: "approximate",
    country: undefined,
    region: undefined,
    city: undefined,
    timezone: undefined
  },
  searchContextSize: "high"
});

// Agent Creation
const myAgent = new Agent({
  name: "MyAgent",
  instructions: "You are a helpful assistant that can search files and the web to answer user questions.",
  model: "gpt-5",
  tools: [fileSearch, webSearchPreview],
  modelSettings: {
    reasoning: {
      effort: "high",
      summary: "auto"
    },
    store: true
  }
});


export const runWorkflow = async (workflow) => {
  return await withTrace("Workflow 1", async () => {
    const conversationHistory = [
      {
        role: "user",
        content: workflow.input_as_text 
      }
    ];

    const runner = new Runner({
      traceMetadata: {
        __trace_source__: "agent-builder",
        workflow_id: "wf_6906bc5401cc8190b7fb2257d4ade56f03c8e90a1cb08052"
      }
    });

    const agentResult = await runner.run(myAgent, conversationHistory);

    if (!agentResult.finalOutput) {
      throw new Error("Agent result is undefined");
    }

    // Return structured result
    return {
      output_text: agentResult.finalOutput
    };
  });
};
