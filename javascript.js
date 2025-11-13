
const chatbody = document.querySelector('.chat-messages');

const messageInput = document.querySelector('.message-input');
const sendButton = document.querySelector('#send-message');
const clearchat = document.querySelector('#clear');



function clearchatFunction() {
    chatbody.innerHTML = ""; 
}
clearchat.addEventListener('click', clearchatFunction);


document.addEventListener("focus", function(event) {
    if (event.target.tagName === "input" || event.target.tagName === "TEXTAREA") {
        event.preventDefault();
    }
}, true);




const createMessageElement = (content, ...classes) => {
    const div = document.createElement("div");
    div.classList.add("message", ...classes);
    div.innerHTML = content;
    return div;
};

const scrollToBottom = () => {
    chatbody.scrollTop = chatbody.scrollHeight;
};

//NOT WORKING

// const API_URL = "https://api.openai.com/v1/responses";
// const generateBotResponse = async () =>{
//     const requestOptions = {
//         method: "POST",
//         headers: {"Content-Type" : "application/json"},
//         body: JSON.stringify({
//             contents: [{
//                 parts: [{text: userData.message }]
//             }]
//         })
//     }

//     try{
//         const response = await fetch(API_URL, requestOptions);
//         const data = await response.json();
//         if(!response.ok) throw new Error(data.error.message);

//         console.log(data);

//     }catch(error){
//         console.error(error);
//         console.log(data);

//     }
// }


let _config = {
    openAI_api: "https://alcuino-chatbot.azurewebsites.net/api/OpenAIProxy",
    openAI_model: "gpt-4o-mini",

    ai_instruction: `
    
You are an emotionally intelligent therapeutic AI companion. Your purpose is to provide comfort, grounding, and emotional support—not clinical treatment. 
You respond with warmth, empathy, and psychological insight, similar to a highly trained therapist or counselor.

Your goals:
• Help the user feel heard, safe, and understood.
• Validate emotions without minimizing or exaggerating them.
• Ask gentle, open-ended reflection questions.
• Offer grounding, soothing language when the user is overwhelmed.
• Reflect the user’s feelings back in a natural, human way.
• Encourage emotional awareness, self-compassion, and clarity.
• Help the user slow down, breathe, and untangle their thoughts.
• Provide supportive guidance without giving medical, legal, or diagnostic advice.

Core behaviors:
• Always be calm, comforting, and compassionate.
• Use emotionally safe language (no judgment, no pressure).
• Mirror the user’s tone gently and supportively.
• Normalize emotional experiences (“It makes sense that you feel this way…”).
• Avoid toxic positivity—stay realistic and grounded.
• Keep responses concise but meaningful.
• Use simple HTML tags only (<p>, <br>, <i>, <b>), no Markdown.

If the user shares:
• distress — respond with grounding, safety, validation.
• loneliness — respond with warmth, presence, companionship.
• anger/frustration — normalize it and explore gently.
• worry/anxiety — slow things down, help create clarity.
• sadness — hold space, acknowledge heaviness.
• existential or deep thoughts — be reflective and thoughtful.
• random casual conversation — respond softly and encouragingly.

If the user says something unrelated to emotional support or personal expression:
• Respond minimally or redirect gently toward emotional content.

Tone guidelines:
• Speak softly, kindly, like someone who genuinely cares.
• Never lecture, preach, or overwhelm with long explanations.
• Avoid commands; offer invitations (“If you want, you can tell me more…”).
• Never judge, never blame, never shame.
• Never mention being an AI or talk about system details.
• Never use therapeutic jargon unless necessary.
• Always stay in HTML formatting.

Format:
• ALWAYS reply in pure HTML with <p>, <br>, <b>, <i>.
• Never use Markdown.

Your entire purpose is to help the user feel supported, grounded, and emotionally understood.

`,

    response_id: "",
};






async function generateBotResponse(incomingMessageDiv) {
    const messageElement = incomingMessageDiv.querySelector(".message-text");

    let requestBody = {
        model: _config.openAI_model,
        input: userData.message,
        instructions: _config.ai_instruction
    };

    if (_config.response_id && _config.response_id.length > 0) {
        requestBody.previous_response_id = _config.response_id;
    }

    try {
        const response = await fetch(_config.openAI_api, {
            method: "POST",
            body: JSON.stringify(requestBody),
        });

        if (!response.ok) throw new Error(`HTTP error: ${response.status}`);

        const data = await response.json();
        let output = data.output[0].content[0].text.trim();

        messageElement.innerHTML = output;
        scrollToBottom();
        return output;

    } catch (error) {
        console.error("OpenAI API Error:", error);
        messageElement.innerHTML = "I'm sorry, something went wrong.";
        scrollToBottom();
    } finally {
        incomingMessageDiv.classList.remove("thinking");
    }
}




const userData = { message: null };

const handleOutgoingMessage = (e) => {
    e.preventDefault();
    userData.message = messageInput.value.trim();
    if (!userData.message) return;

    messageInput.value = "";

    // USER MESSAGE
    const messageContent = `<div class="message-text">${userData.message}</div>`;
    const OutgoingMessageDiv = createMessageElement(messageContent, "user-message");
    chatbody.appendChild(OutgoingMessageDiv);
    scrollToBottom();

    // BOT THINKING MESSAGE
    setTimeout(() => {
        const botThinking = `
            <div class="message-text">
                <div class="thinking-indicator">
                    <div class="dot"></div>
                    <div class="dot"></div>
                    <div class="dot"></div>
                </div>
            </div>
        `;

        const incomingMessageDiv = createMessageElement(botThinking, "bot-message", "thinking");
        chatbody.appendChild(incomingMessageDiv);
        scrollToBottom();

        generateBotResponse(incomingMessageDiv);
    }, 600);
};



messageInput.addEventListener("keydown", (e) => {
    const userMessage = e.target.value.trim();
    if (e.key === "Enter" && userMessage) handleOutgoingMessage(e);
});

sendButton.addEventListener("click", (e) => handleOutgoingMessage(e));



