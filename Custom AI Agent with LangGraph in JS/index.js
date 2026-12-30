import { HumanMessage } from "@langchain/core/messages";
import { ChatGroq } from "@langchain/groq";
import { MessagesAnnotation, StateGraph } from "@langchain/langgraph";
import readline from "node:readline/promises";

/*
    1. Define node function
    2. Build the graph
    3. Compile and invoke the graph
*/

// Initialise the LLM:

const llm = new ChatGroq({
  model: "openai/gpt-oss-120b",
  temperature: 0,
  maxRetries: 2,
});

async function callModel(state) {
  // call the LLM using APIs
  console.log("Calling LLM...");

  const response = await llm.invoke(state.messages);
  return { messages: [response] };
}

// Build the graph

const workflow = new StateGraph(MessagesAnnotation)
  .addNode("Agent", callModel)
  .addEdge("__start__", "Agent")
  .addEdge("Agent", "__end__");

// Compile the graph
const app = workflow.compile();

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
    });

    console.log("User Input", userInput);
    console.log("Final State", finalState);
  }
  rl.close();
}

main();
