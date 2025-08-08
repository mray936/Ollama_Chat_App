const abortControllers = {};
require('dotenv').config();


console.log(process.env.OLLAMA_API, "ai ===========")
// async function streamOllamaResponse(content, onToken, onComplete, chat_id) {
//   const controller = new AbortController();
//   abortControllers[chat_id] = controller;

//   const response = await fetch(process.env.OLLAMA_API, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({ model: 'gemma:2b', prompt: content, stream: true }),
//     signal: controller.signal,
//   });

//   console.log(response, "response status====")

//   const reader = response.body.getReader();
//   const decoder = new TextDecoder();

//   let done = false;
//   while (!done) {
//     const { value, done: readDone } = await reader.read();
//     if (value) {
//       const chunk = decoder.decode(value);
//       const lines = chunk.trim().split('\n');

//       for (const line of lines) {
//         if (!line) continue;
//         const parsed = JSON.parse(line);
//         if (parsed.done) {
//           done = true;
//           break;
//         }
//         await onToken(parsed.response || '');
//       }
//     }
//     done ||= readDone;
//   }

//   onComplete();
// }


async function streamOllamaResponse(content, onToken, onComplete, chat_id) {
  const controller = new AbortController();
  abortControllers[chat_id] = controller;

  try {
    console.log("Sending fetch to:", process.env.OLLAMA_API);
    const response = await fetch(process.env.OLLAMA_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'gemma:2b', prompt: content }),
      signal: controller.signal,
    });

    if (!response.ok) {
      console.error('OLLAMA responded with status:', response.status);
      throw new Error(`OLLAMA API error: ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let done = false;
    while (!done) {
      const { value, done: readDone } = await reader.read();
      if (value) {
        const chunk = decoder.decode(value);
        const lines = chunk.trim().split('\n');

        for (const line of lines) {
          if (!line) continue;
          const parsed = JSON.parse(line);
          if (parsed.done) {
            done = true;
            break;
          }
          await onToken(parsed.response || '');
        }
      }
      done ||= readDone;
    }

    onComplete();
  } catch (error) {
    console.error('Fetch to Ollama failed:', error); // 👈 full error message
    onComplete(); // ensure stream closes
  }
}

module.exports = { streamOllamaResponse, abortControllers };
