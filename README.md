# Rico md

WhatsApp MD bot — connect through the pairing website, then send `.menu`.

## Getting started

1. Deploy this repository to Railway (or run `npm install` and then `npm start` on your server).
2. After deployment, open the website link and enter your number to get a pairing code.
3. In WhatsApp, go to Settings → Linked Devices → Link with phone number instead, then enter the code.
4. Send `.menu` to yourself to get started.

## View-once forwarding

In the owner's chat, send `.antiviewonce on` to forward view-once messages received by the bot to your configured owner number. Send `.antiviewonce off` to disable this.

## Edited messages and status saving

In the owner's chat, send `.antiedit on` to forward edited messages received by the bot to your inbox; send `.antiedit off` to disable this. Reply to a status and send `.save` to save it to the owner's inbox. Existing `.save` behavior for other replied-to messages remains unchanged.

In a group, the bot owner can send `.makemeadmin` to make themselves an admin; the bot must already be a group admin.

## ricomd AI chatbot

Create a Hugging Face access token with permission to call Inference Providers, then add it to Railway as `HF_TOKEN`. The optional `HF_MODEL` variable defaults to `Qwen/Qwen2.5-7B-Instruct:fastest`. The owner of each paired WhatsApp session can use `.chatbot on`, `.chatbot off`, or `.chatbot status`; its setting is independent per paired session. While enabled, ricomd replies to text messages in private chats, not groups, only after five minutes without a message sent from that paired WhatsApp account. The bot cannot observe WhatsApp online status directly, so this inactivity timer is the offline approximation. Replies use the configured `global.location` (currently Ghana) and identify the owner as ricomd. Message text is sent to the selected Hugging Face inference provider to generate replies. Free usage is quota-limited and may vary by account, model, and provider; check Hugging Face billing before enabling paid usage. Chat context and the inactivity timer are held in memory and reset when the bot restarts; after a restart, the five-minute timer starts when the first private message arrives.

## Config

Change the name, owner number, channel, and banner in `setting/config.js`.
No database is required — the bot runs from local files.
