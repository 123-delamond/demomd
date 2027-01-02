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

Create a Hugging Face access token with permission to call Inference Providers, then add it to Railway as `HF_TOKEN`. The optional `HF_MODEL` variable defaults to `Qwen/Qwen2.5-7B-Instruct:fastest`. The owner of each paired WhatsApp session can use `.chatbot on`, `.chatbot off`, or `.chatbot status`; its setting is independent per paired session. While enabled, ricomd replies to text messages in private chats, not groups, only after five minutes without a message sent from that paired WhatsApp account. The bot cannot observe WhatsApp online status directly, so this inactivity timer is the offline approximation. Replies use the configured `global.location` (currently Ghana) and identify the owner as ricomd. Message text is sent to the selected Hugging Face inference provider to generate replies. Free usage is quota-limited and may vary by account, model, and provider; check Hugging Face billing before enabling paid usage. Chat context and the inactivity timer are held in memory and reset when the bot restarts; after a restart, the five-minute timer starts when the first private message arrives.

## Config

Naam, owner number, channel aur banner `setting/config.js` se badlo.
Database nahi chahiye — bot local files se chalta hai.
