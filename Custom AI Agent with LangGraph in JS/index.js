import { HumanMessage } from "@langchain/core/messages";
import { ChatGroq } from "@langchain/groq";
import { MessagesAnnotation, StateGraph } from "@langchain/langgraph";
import readline from "node:readline/promises";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { stat } from "node:fs";
import { TavilySearch } from "@langchain/tavily";
import { MemorySaver } from "@langchain/langgraph";
import { threadId } from "node:worker_threads";

const checkpointer = new MemorySaver();

/*
    1. Define node function
    2. Build the graph
    3. Compile and invoke the graph
*/

// Define the tools for the agent to use:
const tool = new TavilySearch({
  maxResults: 3,
  topic: "general",
  // includeAnswer: false,
  // includeRawContent: false,
  // includeImages: false,
  // includeImageDescriptions: false,
  // searchDepth: "basic",
  // timeRange: "day",
  // includeDomains: [],
  // excludeDomains: [],
});

const tools = [tool];
const toolNode = new ToolNode(tools)

// Initialise the LLM:

const llm = new ChatGroq({
  model: "openai/gpt-oss-20b",
  temperature: 0,
  maxRetries: 2,
}).bindTools(tools);

async function callModel(state) {
  // call the LLM using APIs
  console.log("Calling LLM...");

  const response = await llm.invoke(state.messages);
  return { messages: [response] };
}

function shouldContinue(state){
  // put your condition
  // whether to call a tool or end

  const lastMessage = state.messages[state.messages.length -1];
  // console.log("State: ", state)
  if(lastMessage.tool_calls.length > 0){
    return "tools";
  }
  return "__end__"
}

// Build the graph

const workflow = new StateGraph(MessagesAnnotation)
  .addNode("Agent", callModel)
  .addNode("tools", toolNode)
  .addEdge("__start__", "Agent")
  .addEdge("tools", "Agent")
  .addConditionalEdges("Agent", shouldContinue)

// Compile the graph
const app = workflow.compile({ checkpointer });

async function main() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  while (true) {
    const userInput = await rl.question("You: ");
    if (userInput == "/break") break;

    const finalState = await app.invoke({
      messages: [{ role: "user", content: userInput }],
    }, {
      configurable: { thread_id: "1"}
    });

    const lastMessage = finalState.messages[finalState.messages.length -1];
    console.log("User Input", userInput);
    // console.log("Final State", finalState);
    console.log("AI Response: ", lastMessage.content)
  }
  rl.close();
}

main();
