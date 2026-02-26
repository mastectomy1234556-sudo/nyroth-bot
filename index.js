const {
    Client,
    GatewayIntentBits,
    EmbedBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    ButtonBuilder,
    ButtonStyle,
    ChannelType,
    PermissionsBitField
} = require('discord.js');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

const TOKEN = process.env.TOKEN;
const PRODUCT_CHANNEL_ID = "1476226453581594786";
const TICKET_CHANNEL_ID = "1476226434295922718";
const STAFF_ROLE_ID = "1476231235486617851";

/* ================= PRODUCTS ================= */

const products = {
    nitro: "Nitro",
    decors: "Decors",
    nameplates: "NamePlates",
    boosts: "Server Boosts",
    fees: "Exchange Fees",
    aged: "Aged Discord Accounts",
    members: "Members",
    tiktok: "TikTok",
    instagram: "Instagram",
    stake: "Stake",
    chatgpt: "ChatGPT",
    spotify: "Spotify",
    net: "Netflix",
    youtube: "YouTube",
    minecraft: "Minecraft",
    paypal: "PayPal Accounts",
    nordvpn: "NordVPN Accounts"
};

/* ================= READY ================= */

client.once('ready', async () => {
    console.log(`Logged in as ${client.user.tag}`);
    await sendBanner();
    await sendTicketPanel();
});

/* ================= PRODUCT BANNER ================= */

async function sendBanner() {
    const channel = await client.channels.fetch(PRODUCT_CHANNEL_ID);

    const embed = new EmbedBuilder()
        .setColor("#00ff00")
        .setTitle("NYROTH SHOP")
        .setDescription("Use **!product** to view all products.")
        .setFooter({ text: "Only ! commands allowed • Auto deletes in 15s" });

    await channel.send({ embeds: [embed] });
}

/* ================= PRODUCT COMMANDS ================= */

client.on('messageCreate', async message => {

    if (message.author.bot) return;
    if (message.channel.id !== PRODUCT_CHANNEL_ID) return;

    if (!message.content.startsWith("!")) {
        return message.delete().catch(() => {});
    }

    const cmd = message.content.slice(1).toLowerCase();

    /* ===== !PRODUCT LIST ===== */

    if (cmd === "product") {

        const embed = new EmbedBuilder()
            .setColor("#00ff99")
            .setTitle("🛒 Product List")
            .setDescription(`
:n1tr0: To Check Nitro Price Use :
\`!nitro\`

:gift~1: To Check Decors Price Use :
\`!decors\`

:gift~1: To Check NamePlates Price Use :
\`!nameplates\`

:boosts: To Check Server Boosts Price Use :
\`!boosts\`

:1365716345404129400: To Check Exchange Fees Use :
\`!fees\`

:ADdiscord: To Check Aged Discord Account Use :
\`!aged\`

:member: To Check Members Price Use :
\`!members\`

:PC_Tiktok: To Check TikTok Price Use :
\`!tiktok\`

:insta: To Check Instagram Price Use :
\`!instagram\`

:stake: To Check Stake Price Use :
\`!stake\`

:chatgpt: To Check ChatGPT Price Use :
\`!chatgpt\`

:spotify~1: To Check Spotify Price Use :
\`!spotify\`

:NetflixBlack: To Check Netflix Price Use :
\`!net\`

:YouTube: To Check YouTube Price Use :
\`!youtube\`

:minecraft_bounce: To Check Minecraft Price Use :
\`!minecraft\`

:ppl: To Check PayPal Accounts Price Use :
\`!paypal\`

:lock~1: To Check NordVPN Account Price Use :
\`!nordvpn\`
            `)
            .setFooter({ text: "Deletes in 15 seconds • Open ticket to purchase" });

        const sent = await message.channel.send({ embeds: [embed] });

        setTimeout(() => {
            message.delete().catch(() => {});
            sent.delete().catch(() => {});
        }, 15000);

        return;
    }

    /* ===== INDIVIDUAL PRODUCT COMMAND ===== */

    if (products[cmd]) {

        const embed = new EmbedBuilder()
            .setColor("#5865F2")
            .setTitle(`💎 ${products[cmd]} Prices`)
            .setDescription(`
To purchase **${products[cmd]}**, open a ticket in the ticket channel.
            `)
            .setFooter({ text: "Deletes in 15 seconds" });

        const sent = await message.channel.send({ embeds: [embed] });

        setTimeout(() => {
            message.delete().catch(() => {});
            sent.delete().catch(() => {});
        }, 15000);

        return;
    }
});

/* ================= TICKET PANEL ================= */

async function sendTicketPanel() {

    const channel = await client.channels.fetch(TICKET_CHANNEL_ID);

    const embed = new EmbedBuilder()
        .setColor("#2B2D31")
        .setTitle("🔒 Open a Ticket")
        .setDescription("Select Purchase to buy a product.");

    const select = new StringSelectMenuBuilder()
        .setCustomId("ticket_select")
        .setPlaceholder("Choose option")
        .addOptions([
            { label: "Purchase", emoji: "🛒", value: "purchase" }
        ]);

    const row = new ActionRowBuilder().addComponents(select);

    await channel.send({ embeds: [embed], components: [row] });
}

/* ================= INTERACTIONS ================= */

client.on('interactionCreate', async interaction => {

    /* ===== PURCHASE SELECT ===== */

    if (interaction.isStringSelectMenu() && interaction.customId === "ticket_select") {

        if (interaction.values[0] === "purchase") {

            const rows = [];
            let row = new ActionRowBuilder();
            let count = 0;

            for (const key in products) {

                row.addComponents(
                    new ButtonBuilder()
                        .setCustomId(`buy_${key}`)
                        .setLabel(products[key])
                        .setStyle(ButtonStyle.Primary)
                );

                count++;
                if (count === 5) {
                    rows.push(row);
                    row = new ActionRowBuilder();
                    count = 0;
                }
            }

            if (count > 0) rows.push(row);

            return interaction.reply({
                content: "Select a product:",
                components: rows,
                ephemeral: true
            });
        }
    }

    /* ===== PRODUCT BUTTON ===== */

    if (interaction.isButton() && interaction.customId.startsWith("buy_")) {

        const productKey = interaction.customId.replace("buy_", "");

        const channel = await interaction.guild.channels.create({
            name: `${productKey}-${interaction.user.username}`,
            type: ChannelType.GuildText,
            permissionOverwrites: [
                { id: interaction.guild.id, deny: [PermissionsBitField.Flags.ViewChannel] },
                { id: interaction.user.id, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages] },
                { id: STAFF_ROLE_ID, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages] }
            ]
        });

        const paymentSelect = new StringSelectMenuBuilder()
            .setCustomId("payment_method")
            .setPlaceholder("Select payment method")
            .addOptions([
                { label: "PayPal", emoji: "💰", value: "PayPal" },
                { label: "Crypto", emoji: "🪙", value: "Crypto" }
            ]);

        const quantitySelect = new StringSelectMenuBuilder()
            .setCustomId("quantity_select")
            .setPlaceholder("Select quantity")
            .addOptions([
                { label: "1", value: "1" },
                { label: "2", value: "2" },
                { label: "3", value: "3" },
                { label: "5", value: "5" },
                { label: "10", value: "10" }
            ]);

        const closeButton = new ButtonBuilder()
            .setCustomId("close_ticket")
            .setLabel("Close Ticket")
            .setStyle(ButtonStyle.Danger);

        const row1 = new ActionRowBuilder().addComponents(paymentSelect);
        const row2 = new ActionRowBuilder().addComponents(quantitySelect);
        const row3 = new ActionRowBuilder().addComponents(closeButton);

        await channel.send({
            content: `<@${interaction.user.id}> <@&${STAFF_ROLE_ID}>`,
            embeds: [
                new EmbedBuilder()
                    .setColor("#5865F2")
                    .setTitle("Order Ticket")
                    .setDescription(`
Product: **${products[productKey]}**

Select:
• Payment Method
• Quantity
                    `)
            ],
            components: [row1, row2, row3]
        });

        return interaction.reply({
            content: `✅ Ticket created: ${channel}`,
            ephemeral: true
        });
    }

    /* ===== PAYMENT ===== */

    if (interaction.isStringSelectMenu() && interaction.customId === "payment_method") {
        return interaction.reply({
            content: `💰 Payment method selected: **${interaction.values[0]}**`
        });
    }

    /* ===== QUANTITY ===== */

    if (interaction.isStringSelectMenu() && interaction.customId === "quantity_select") {
        return interaction.reply({
            content: `🧮 Quantity selected: **${interaction.values[0]}**`
        });
    }

    /* ===== CLOSE ===== */

    if (interaction.isButton() && interaction.customId === "close_ticket") {
        await interaction.reply({ content: "🔒 Closing ticket in 5 seconds..." });
        setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
    }
});

client.login(TOKEN);