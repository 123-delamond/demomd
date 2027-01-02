# Rico md

WhatsApp MD bot — pairing website se connect karo, phir `.menu` bhejo.

## Chalana kaise hai

1. Railway par is repo ko deploy karo (ya apne server par `npm install` phir `npm start`).
2. Deploy ke baad jo website link mile, wahan apna number daal kar pairing code lo.
3. WhatsApp → Settings → Linked Devices → Link with phone number instead → code likho.
4. Khud ko `.menu` bhejo — bot chal gaya.

## View-once forwarding

Owner chat mein `.antiviewonce on` bhejne par bot ko milne wale view-once messages tumhare configured owner number par forward honge. Isse band karne ke liye `.antiviewonce off` bhejo.

## Edited messages and status saving

Owner chat mein `.antiedit on` bhejo to bot ko milne wale edited messages inbox mein forward honge; `.antiedit off` se band karo. Kisi status ka reply karke `.save` bhejne par status owner inbox mein save hoga. Existing `.save` behavior for other replied-to messages remains unchanged.

Group mein bot owner `.makemeadmin` bhej kar khud ko admin bana sakta hai; bot ko pehle se group admin hona chahiye.

## ricomd AI chatbot

Set `OPENAI_API_KEY` in Railway's environment variables before turning on AI replies. The optional `OPENAI_MODEL` variable defaults to `gpt-4o-mini`. In the owner's chat, use `.chatbot on`, `.chatbot off`, or `.chatbot status`; while enabled, ricomd replies to text messages in private chats, not groups. Replies use the configured `global.location` (currently Ghana) and identify the owner as ricomd. Message text is sent to OpenAI to generate replies, and API usage may incur charges. Chat context is held in memory and resets when the bot restarts.

## Config

Naam, owner number, channel aur banner `setting/config.js` se badlo.
Database nahi chahiye — bot local files se chalta hai.
