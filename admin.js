let secret = "";
let cursor = null;
let authMode = "owner";

const status = document.querySelector("#admin-status");

function navigate(tab) {
    document.querySelectorAll("[data-admin-page]").forEach((page) => page.hidden = page.dataset.adminPage !== tab);
    document.querySelectorAll("[data-admin-tab]").forEach((button) => button.classList.toggle("active", button.dataset.adminTab === tab));
}

function baseUrl() {
    const value = window.APP_CONFIG?.apiBaseUrl?.trim();
    if (!value) throw new Error("Set apiBaseUrl in config.js");
    const url = new URL(value);
    if (url.protocol !== "https:") throw new Error("The backend must use HTTPS");
    return url.href.replace(/\/+$/, "");
}
async function request(path, method = "GET", body) {
    const response = await fetch(`${baseUrl()}${path}`, {
        method,
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${secret}`
        },
        body: body === undefined ? undefined : JSON.stringify(body)
    });
    const data = await response.json().catch(() => ({
        error: "The backend returned an invalid response"
    }));
    if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
    return data;
}

function nanoToHfc(value) {
    if (typeof value !== "string" || !/^\d+$/.test(value)) return "0";
    const n = BigInt(value);
    const whole = n / 100000000n;
    const fraction = (n % 100000000n).toString().padStart(8, "0").replace(/0+$/, "");
    return fraction ? `${whole}.${fraction}` : String(whole);
}

function hfcToNano(value) {
    const text = String(value).trim();
    if (!/^\d+(?:\.\d{1,8})?$/.test(text)) throw new Error("Invalid HFC amount");
    const [whole, frac = ""] = text.split(".");
    return (BigInt(whole) * 100000000n + BigInt(frac.padEnd(8, "0"))).toString();
}

async function loadStats() {
    try {
        const [{
            stats
        }, {
            orders
        }, {
            withdrawals
        }] = await Promise.all([request("/api/admin/stats"), request("/api/admin/gift-orders"), request("/api/admin/withdrawals")]);
        document.querySelector("#stat-users").textContent = stats?.totalUsers || 0;
        document.querySelector("#stat-active").textContent = stats?.activeUsers30d || 0;
        document.querySelector("#stat-gift-orders").textContent = orders.orders.filter((item) => item.status === "pending").length;
        document.querySelector("#stat-withdrawals").textContent = withdrawals.withdrawals.filter((item) => item.status === "pending").length;
    } catch (error) {
        status.textContent = error.message
    }
}
async function loadMissions() {
    const data = await request("/api/admin/missions");
    const list = document.querySelector("#mission-list");
    list.replaceChildren();
    data.missions.forEach((mission) => {
        const card = document.createElement("article");
        card.className = "admin-mission-card";
        card.innerHTML = '<div><strong></strong><span></span></div><div class="admin-card-actions"><button class="secondary-button" type="button">Edit</button><button class="secondary-button" type="button"></button></div>';
        card.querySelector("strong").textContent = mission.title_en || mission.title_uk || "";
        card.querySelector("span").textContent = `${mission.condition_type} · target ${mission.target} · reward ${nanoToHfc(mission.reward_nano)} HFC · ${mission.active ? "active" : "disabled"}`;
        const edit = card.querySelectorAll("button")[0];
        edit.addEventListener("click", () => fillMission(mission));
        const toggle = card.querySelectorAll("button")[1];
        toggle.textContent = mission.active ? "Disable" : "Enable";
        toggle.addEventListener("click", async () => {
            try {
                await saveMission({
                    id: mission.id,
                    titleEn: mission.title_en,
                    titleUk: mission.title_uk,
                    descriptionEn: mission.description_en,
                    descriptionUk: mission.description_uk,
                    conditionType: mission.condition_type,
                    subscriptionUrl: mission.subscription_url,
                    target: mission.target,
                    rewardHfc: nanoToHfc(mission.reward_nano),
                    sortOrder: mission.sort_order,
                    active: mission.active ? false : true
                });
                await loadMissions()
            } catch (error) {
                status.textContent = error.message
            }
        });
        list.append(card)
    });
}

function fillMission(mission) {
    const form = document.querySelector("#mission-form");
    form.elements.id.value = mission.id;
    form.elements.titleEn.value = mission.title_en || "";
    form.elements.titleUk.value = mission.title_uk || "";
    form.elements.descriptionEn.value = mission.description_en || "";
    form.elements.descriptionUk.value = mission.description_uk || "";
    form.elements.subscriptionUrl.value = mission.subscription_url || "";
    form.elements.conditionType.value = mission.condition_type;
    form.elements.target.value = mission.target;
    form.elements.rewardHfc.value = nanoToHfc(mission.reward_nano);
    form.elements.sortOrder.value = mission.sort_order || 0;
    form.elements.active.value = mission.active ? "true" : "false";
    navigate("missions")
}
async function saveMission(values) {
    return request("/api/admin/missions", "POST", {
        id: values.id,
        titleEn: values.titleEn || "",
        titleUk: values.titleUk || "",
        descriptionEn: values.descriptionEn || "",
        descriptionUk: values.descriptionUk || "",
        subscriptionUrl: values.subscriptionUrl || "",
        conditionType: values.conditionType,
        target: Number(values.target),
        rewardNano: hfcToNano(values.rewardHfc),
        sortOrder: Number(values.sortOrder) || 0,
        active: values.active
    })
}

async function loadGifts() {
    const data = await request("/api/admin/gifts");
    const list = document.querySelector("#gift-list");
    list.replaceChildren();
    data.gifts.forEach((gift) => {
        const card = document.createElement("article");
        card.className = "admin-gift-card";
        card.innerHTML = '<div><strong></strong><span></span></div><div class="admin-card-actions"><button class="secondary-button" type="button">Edit</button><button class="secondary-button" type="button"></button></div>';
        card.querySelector("strong").textContent = `${gift.emoji||"🎁"} ${gift.title}`;
        card.querySelector("span").textContent = `${nanoToHfc(gift.price_nano)} HFC · ${gift.active ? "active" : "disabled"}`;
        card.querySelectorAll("button")[0].addEventListener("click", () => fillGift(gift));
        const toggle = card.querySelectorAll("button")[1];
        toggle.textContent = gift.active ? "Disable" : "Enable";
        toggle.addEventListener("click", async () => {
            try {
                await request("/api/admin/gifts", "POST", {
                    id: gift.id,
                    title: gift.title,
                    emoji: gift.emoji,
                    priceNano: gift.price_nano,
                    imageUrl: gift.image_url || "",
                    sortOrder: gift.sort_order,
                    active: !gift.active
                });
                await loadGifts()
            } catch (error) {
                status.textContent = error.message
            }
        });
        list.append(card)
    })
}

function fillGift(gift) {
    const form = document.querySelector("#gift-form");
    form.elements.id.value = gift.id;
    form.elements.title.value = gift.title;
    form.elements.emoji.value = gift.emoji || "🎁";
    form.elements.priceHfc.value = nanoToHfc(gift.price_nano);
    form.elements.imageUrl.value = gift.image_url || "";
    form.elements.sortOrder.value = gift.sort_order || 0;
    form.elements.active.value = gift.active ? "true" : "false";
    navigate("gifts")
}

function addBulkGiftRow() {
    const rows = document.querySelector("#bulk-gift-rows");
    const row = document.createElement("div");
    row.className = "bulk-gift-row";
    row.innerHTML = '<label class="form-field"><span>Gift name</span><input name="title" maxlength="120" required /></label><label class="form-field"><span>Emoji</span><input name="emoji" maxlength="12" value="🎁" /></label><label class="form-field bulk-gift-price"><span>Price (HFC)</span><input name="priceHfc" type="number" min="0.00000001" step="0.00000001" required /></label><label class="form-field bulk-gift-image"><span>Image / URL</span><input name="imageUrl" maxlength="500" /></label><label class="form-field"><span>Order</span><input name="sortOrder" type="number" value="0" /></label><button class="secondary-button" type="button" data-remove-bulk-gift>Remove</button>';
    rows.append(row);
}

async function loadGiftOrders() {
    const data = await request("/api/admin/gift-orders");
    const list = document.querySelector("#gift-order-list");
    list.replaceChildren();
    if (!data.orders.length) {
        list.innerHTML = '<p class="empty-state">No gift requests yet.</p>';
        return
    }
    data.orders.forEach((order) => {
        const card = document.createElement("article");
        card.className = "admin-withdrawal-card";
        card.innerHTML = '<div><strong></strong><span></span></div><div class="admin-withdrawal-actions"></div>';
        card.querySelector("strong").textContent = `${order.gift_title} · ${nanoToHfc(order.price_nano)} HFC`;
        card.querySelector("span").textContent = `${order.first_name||""} ${order.last_name||""} · Telegram ID ${order.telegram_user_id} · ${order.status}`;
        const actions = card.querySelector(".admin-withdrawal-actions");
        if (order.status === "pending") addAction(actions, "Approve", () => giftAction(order.id, "approve"));
        if (order.status === "approved") addAction(actions, "Fulfilled", () => giftAction(order.id, "fulfilled"));
        if (order.status === "pending" || order.status === "approved") addAction(actions, "Reject", () => giftAction(order.id, "reject"));
        list.append(card)
    })
}

function addAction(parent, label, handler) {
    const button = document.createElement("button");
    button.className = "secondary-button";
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", async () => {
        button.disabled = true;
        try {
            await handler();
            await Promise.all([loadGiftOrders(), loadStats()])
        } catch (error) {
            status.textContent = error.message;
            button.disabled = false
        }
    });
    parent.append(button)
}
async function giftAction(id, action) {
    await request(`/api/admin/gift-orders/${id}/${action}`, "POST")
}

async function loadWithdrawals() {
    const data = await request("/api/admin/withdrawals");
    const list = document.querySelector("#withdrawal-list");
    list.replaceChildren();
    if (!data.withdrawals.length) {
        list.innerHTML = '<p class="empty-state">No withdrawal requests yet.</p>';
        return
    }
    data.withdrawals.forEach((item) => {
        const card = document.createElement("article");
        card.className = "admin-withdrawal-card";
        card.innerHTML = '<div><strong></strong><span></span></div><div class="admin-withdrawal-actions"></div>';
        card.querySelector("strong").textContent = `${nanoToHfc(item.amount_nano)} TON`;
        card.querySelector("span").textContent = `Telegram ID ${item.telegram_user_id} · ${item.status} · ${item.wallet_address}`;
        const actions = card.querySelector(".admin-withdrawal-actions");
        if (item.status === "pending") addAction(actions, "Approve", () => request(`/api/admin/withdrawals/${item.id}/approve`, `POST`));
        if (item.status === "approved") addAction(actions, "Paid", () => request(`/api/admin/withdrawals/${item.id}/paid`, `POST`));
        if (item.status === "pending") addAction(actions, "Reject", () => request(`/api/admin/withdrawals/${item.id}/reject`, `POST`));
        addAction(actions, "Refresh", () => loadWithdrawals());
        list.append(card)
    })
}

async function loadUsers() {
    if (cursor === null) {
        document.querySelector("#user-list").replaceChildren();
        document.querySelector("#admin-user-profile").hidden = true;
        document.querySelector("#admin-user-back").hidden = true
    }
    document.querySelector("#user-list").hidden = false;
    const path = cursor ? `/api/admin/users?cursor=${encodeURIComponent(cursor)}` : "/api/admin/users";
    const data = await request(path);
    cursor = data.nextCursor;
    const list = document.querySelector("#user-list");
    data.users.forEach((user) => {
        const card = document.createElement("article");
        card.className = "admin-user-card";
        card.innerHTML = '<div class="admin-user-summary"><strong></strong><span class="admin-user-handle"></span><small class="admin-user-meta"></small></div>';
        const name = [user.first_name, user.last_name].filter(Boolean).join(" ");
        card.querySelector("strong").textContent = name || (user.telegram_username ? `@${user.telegram_username}` : "Telegram user");
        card.querySelector(".admin-user-handle").textContent = user.telegram_username ? `@${user.telegram_username}` : "Username not provided";
        card.querySelector(".admin-user-meta").textContent = `ID ${user.telegram_user_id} · Balance ${nanoToHfc(user.balance_nano)} HFC`;
        const open = document.createElement("button");
        open.className = "secondary-button";
        open.type = "button";
        open.textContent = "Open profile";
        open.addEventListener("click", () => openAdminUser(user.telegram_user_id));
        card.append(open);
        list.append(card)
    });
    document.querySelector("#users-more").hidden = !cursor
}

async function openAdminUser(userId) {
    const data = await request(`/api/admin/users/${userId}`);
    const profile = document.querySelector("#admin-user-profile");
    const name = [data.profile.first_name, data.profile.last_name].filter(Boolean).join(" ") || (data.profile.telegram_username ? `@${data.profile.telegram_username}` : `ID ${data.profile.telegram_user_id}`);
    profile.hidden = false;
    document.querySelector("#user-list").hidden = true;
    document.querySelector("#users-more").hidden = true;
    document.querySelector("#admin-user-back").hidden = false;
    profile.innerHTML = '<div class="admin-profile-head"><div class="admin-profile-avatar"></div><div><span>FULL PROFILE</span><h2></h2><p></p></div></div><div class="admin-profile-grid"><article><span>Telegram ID</span><strong></strong></article><article><span>HFC balance</span><strong></strong></article><article><span>Taps</span><strong></strong></article><article><span>Referrals</span><strong></strong></article><article><span>Referral HFC</span><strong></strong></article><article><span>Latest wallet</span><strong></strong></article></div><div class="admin-profile-section"><h3>Withdrawal history</h3><div id="admin-profile-withdrawals"></div></div><div class="admin-profile-section"><h3>Gift history</h3><div id="admin-profile-gifts"></div></div>';
    profile.querySelector(".admin-profile-avatar").textContent = name.charAt(0).toUpperCase();
    profile.querySelector("h2").textContent = name;
    profile.querySelector("p").textContent = data.profile.telegram_username ? `@${data.profile.telegram_username}` : "Username not provided";
    const fields = profile.querySelectorAll(".admin-profile-grid article strong");
    fields[0].textContent = data.profile.telegram_user_id;
    fields[1].textContent = nanoToHfc(data.mining.balance_nano);
    fields[2].textContent = data.mining.taps_total;
    fields[3].textContent = data.referrals;
    fields[4].textContent = nanoToHfc(data.referralBonusNano);
    fields[5].textContent = data.latestWallet || "Not provided";
    const withdrawalList = profile.querySelector("#admin-profile-withdrawals");
    withdrawalList.replaceChildren();
    if (!data.withdrawals.length) withdrawalList.innerHTML = '<p class="empty-state">No withdrawal requests.</p>';
    data.withdrawals.forEach((item) => {
        const row = document.createElement("article");
        row.className = "admin-profile-row";
        row.innerHTML = '<strong></strong><span></span>';
        row.querySelector("strong").textContent = `${nanoToHfc(item.amount_nano)} TON`;
        row.querySelector("span").textContent = `${item.status} · ${item.wallet_address}`;
        withdrawalList.append(row)
    });
    const giftList = profile.querySelector("#admin-profile-gifts");
    giftList.replaceChildren();
    if (!data.giftOrders.length) giftList.innerHTML = '<p class="empty-state">No gift exchanges.</p>';
    data.giftOrders.forEach((item) => {
        const row = document.createElement("article");
        row.className = "admin-profile-row";
        row.innerHTML = '<strong></strong><span></span>';
        row.querySelector("strong").textContent = item.gift_id;
        row.querySelector("span").textContent = `${nanoToHfc(item.price_nano)} HFC · ${item.status}`;
        giftList.append(row)
    });
}

async function loadSettings() {
    try {
        const data = await request("/api/admin/coin-settings");
        const form = document.querySelector("#settings-form");
        if (data.settings?.tap_reward_nano) form.elements.tapRewardHfc.value = nanoToHfc(data.settings.tap_reward_nano);
        form.elements.subscriptionChannel.value = data.settings?.subscription_channel || "";
        form.elements.withdrawalEnabled.value = data.settings?.withdrawal_enabled !== "0" ? "true" : "false";
        const startsAt = Number(data.settings?.withdrawal_starts_at || 0);
        if (startsAt > 0) {
            const startDate = new Date(startsAt * 1000);
            form.elements.withdrawalStartsAt.value = new Date(startDate.getTime() - startDate.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
        }
        const deadline = Number(data.settings?.withdrawal_deadline || 0);
        if (deadline > 0) {
            const date = new Date(deadline * 1000);
            const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
            form.elements.deadline.value = local;
        }
    } catch (error) {
        status.textContent = error.message;
    }
}

async function loadNews() {
    const data = await request("/api/admin/news");
    const list = document.querySelector("#news-admin-list");
    list.replaceChildren();
    data.news.forEach((item) => {
        const card = document.createElement("article");
        card.className = "admin-news-card";
        card.innerHTML = '<div><strong></strong><span></span></div><div class="admin-card-actions"><button class="secondary-button" type="button">Edit</button><button class="secondary-button" type="button"></button></div>';
        card.querySelector("strong").textContent = item.title_en || item.title_uk || "";
        card.querySelector("span").textContent = `${item.active ? "Active" : "Hidden"} · ${new Date(item.published_at * 1000).toLocaleString("en-GB")}`;
        card.querySelectorAll("button")[0].addEventListener("click", () => {
            const form = document.querySelector("#news-form");
            form.elements.id.value = item.id;
            form.elements.titleEn.value = item.title_en || "";
            form.elements.textEn.value = item.text_en || "";
            form.elements.titleUk.value = item.title_uk || "";
            form.elements.textUk.value = item.text_uk || "";
            form.elements.active.value = item.active ? "true" : "false";
            navigate("news");
        });
        const toggle = card.querySelectorAll("button")[1];
        toggle.textContent = item.active ? "Hide" : "Publish";
        toggle.addEventListener("click", async () => {
            try {
                await request("/api/admin/news", "POST", {
                    id: item.id,
                    titleEn: item.title_en,
                    textEn: item.text_en,
                    titleUk: item.title_uk,
                    textUk: item.text_uk,
                    active: !item.active,
                    publishedAt: item.published_at
                });
                await loadNews();
            } catch (error) {
                status.textContent = error.message;
            }
        });
        list.append(card);
    });
}

async function loadReferrals() {
    const data = await request("/api/admin/referrals");
    document.querySelector("#admin-referral-count").textContent = String(data.referrals.length);
    const paid = data.awards.reduce((sum, item) => sum + BigInt(item.amount_nano || "0"), 0n);
    document.querySelector("#admin-referral-paid").textContent = nanoToHfc(paid.toString());
    document.querySelector("#admin-referral-reward").textContent = `${nanoToHfc(data.rewardNano)} HFC`;
    document.querySelector("#referral-settings-form").elements.rewardHfc.value = nanoToHfc(data.rewardNano);
    const list = document.querySelector("#admin-referral-list");
    list.replaceChildren();
    if (!data.referrals.length) list.innerHTML = '<p class="empty-state">No referrals yet.</p>';
    data.referrals.forEach((item) => {
        const card = document.createElement("article");
        card.className = "admin-referral-card";
        const inviter = item.referrer_first_name || (item.referrer_username ? `@${item.referrer_username}` : `ID ${item.referrer_telegram_user_id}`);
        const invited = item.referred_first_name || (item.referred_username ? `@${item.referred_username}` : `ID ${item.referred_telegram_user_id}`);
        card.innerHTML = '<div><strong></strong><span></span></div><strong class="admin-referral-award"></strong>';
        card.querySelector("strong").textContent = `${inviter} → ${invited}`;
        card.querySelector("span").textContent = new Date(item.created_at * 1000).toLocaleString("en-GB");
        const award = data.awards.find((entry) => entry.referred_telegram_user_id === item.referred_telegram_user_id);
        card.querySelector(".admin-referral-award").textContent = `+${nanoToHfc(award?.amount_nano||data.rewardNano)} HFC`;
        list.append(card);
    });
}

async function loadTerms() {
    const data = await request("/api/admin/terms");
    const form = document.querySelector("#admin-terms-form");
    form.elements.en.value = data.terms.en || "";
    form.elements.uk.value = data.terms.uk || "";
}
async function loadAll() {
    await Promise.all([loadStats(), loadMissions(), loadGifts(), loadNews(), loadReferrals(), loadGiftOrders(), loadWithdrawals(), loadUsers(), loadSettings(), loadTerms()])
}

function setAuthMode(mode) {
    authMode = mode;
    const ownerMode = mode === "owner";
    document.querySelector("#owner-secret-field").hidden = !ownerMode;
    document.querySelector("#admin-credentials-fields").hidden = ownerMode;
    document.querySelector("#owner-secret").required = ownerMode;
    document.querySelector("#admin-login").required = !ownerMode;
    document.querySelector("#admin-password").required = !ownerMode;
    document.querySelectorAll("[data-admin-auth-mode]").forEach((button) => {
        const active = button.dataset.adminAuthMode === mode;
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
    });
}

document.querySelectorAll("[data-admin-auth-mode]").forEach((button) => button.addEventListener("click", () => setAuthMode(button.dataset.adminAuthMode)));
setAuthMode(authMode);
document.querySelector("#admin-auth").addEventListener("submit", async (event) => {
    event.preventDefault();
    secret = "";
    document.querySelector("#admin-workspace").hidden = true;
    document.querySelector("#admin-accounts-tab").hidden = true;
    status.textContent = "";
    try {
        const ownerMode = authMode === "owner";
        const path = ownerMode ? "/api/admin/owner-login" : "/api/admin/login";
        const body = ownerMode ?
            {
                secret: document.querySelector("#owner-secret").value
            } :
            {
                login: document.querySelector("#admin-login").value.trim(),
                password: document.querySelector("#admin-password").value
            };
        const auth = await request(path, "POST", body);
        secret = auth.token;
        await loadAll();
        document.querySelector("#admin-accounts-tab").hidden = !ownerMode;
        navigate("overview");
        document.querySelector("#admin-workspace").hidden = false;
        status.textContent = "Admin panel loaded.";
    } catch (error) {
        secret = "";
        status.textContent = error.message
    }
});
document.querySelector("#admin-account-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const accountStatus = document.querySelector("#admin-account-status");
    try {
        await request("/api/admin/accounts", "POST", {
            login: form.get("login"),
            password: form.get("password")
        });
        accountStatus.textContent = "Administrator account created.";
        formElement.reset();
    } catch (error) {
        accountStatus.textContent = error.message
    }
});
document.querySelectorAll("[data-admin-tab]").forEach((button) => button.addEventListener("click", () => navigate(button.dataset.adminTab)));
document.querySelector("#stats-refresh").addEventListener("click", loadStats);
document.querySelector("#mission-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
        await saveMission({
            id: form.get("id") || undefined,
            titleEn: form.get("titleEn"),
            titleUk: form.get("titleUk"),
            descriptionEn: form.get("descriptionEn"),
            descriptionUk: form.get("descriptionUk"),
            subscriptionUrl: form.get("subscriptionUrl"),
            conditionType: form.get("conditionType"),
            target: form.get("target"),
            rewardHfc: form.get("rewardHfc"),
            sortOrder: form.get("sortOrder"),
            active: form.get("active") === "true"
        });
        status.textContent = "Mission saved.";
        event.currentTarget.reset();
        await loadMissions()
    } catch (error) {
        status.textContent = error.message
    }
});
document.querySelector("#gift-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
        await request("/api/admin/gifts", "POST", {
            id: form.get("id") || undefined,
            title: form.get("title"),
            emoji: form.get("emoji"),
            priceNano: hfcToNano(form.get("priceHfc")),
            imageUrl: form.get("imageUrl"),
            sortOrder: Number(form.get("sortOrder")) || 0,
            active: form.get("active") === "true"
        });
        status.textContent = "Gift saved.";
        event.currentTarget.reset();
        await loadGifts()
    } catch (error) {
        status.textContent = error.message
    }
});
const bulkGiftRows = document.querySelector("#bulk-gift-rows");
document.querySelector("#add-bulk-gift-row").addEventListener("click", addBulkGiftRow);
bulkGiftRows.addEventListener("click", (event) => {
    const removeButton = event.target.closest("[data-remove-bulk-gift]");
    if (!removeButton) return;
    removeButton.closest(".bulk-gift-row").remove();
    if (!bulkGiftRows.children.length) addBulkGiftRow();
});
for (let index = 0; index < 3; index += 1) addBulkGiftRow();
document.querySelector("#bulk-gift-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const saveButton = form.querySelector('button[type="submit"]');
    const statusElement = document.querySelector("#bulk-gift-status");
    const rows = [...bulkGiftRows.querySelectorAll(".bulk-gift-row")];
    const failures = [];
    let saved = 0;
    saveButton.disabled = true;
    for (const [index, row] of rows.entries()) {
        try {
            await request("/api/admin/gifts", "POST", {
                title: row.querySelector('[name="title"]').value.trim(),
                emoji: row.querySelector('[name="emoji"]').value.trim() || "🎁",
                priceNano: hfcToNano(row.querySelector('[name="priceHfc"]').value),
                imageUrl: row.querySelector('[name="imageUrl"]').value.trim(),
                sortOrder: Number(row.querySelector('[name="sortOrder"]').value) || 0,
                active: true,
            });
            row.remove();
            saved += 1;
        } catch (error) {
            failures.push(`Row ${index + 1}: ${error.message}`);
        }
    }
    if (!bulkGiftRows.children.length) addBulkGiftRow();
    try {
        await loadGifts();
    } catch (error) {
        failures.push(error.message);
    }
    statusElement.textContent = failures.length
        ? `Saved ${saved} gifts. ${failures.join(" ")}`
        : `Saved ${saved} gifts.`;
    saveButton.disabled = false;
});
document.querySelector("#settings-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
        const deadlineValue = form.get("deadline");
        const deadline = deadlineValue ? Math.floor(new Date(deadlineValue).getTime() / 1000) : 0;
        await request("/api/admin/coin-settings", "POST", {
            tapRewardNano: hfcToNano(form.get("tapRewardHfc")),
            subscriptionChannel: String(form.get("subscriptionChannel") || ""),
            withdrawalEnabled: form.get("withdrawalEnabled") === "true",
            withdrawalStartsAt: form.get("withdrawalStartsAt") ? Math.floor(new Date(form.get("withdrawalStartsAt")).getTime() / 1000) : 0,
            withdrawalDeadline: deadline
        });
        status.textContent = "Coin settings saved."
    } catch (error) {
        status.textContent = error.message
    }
});
document.querySelector("#users-more").addEventListener("click", loadUsers);
document.querySelector("#admin-user-back").addEventListener("click", () => {
    document.querySelector("#admin-user-profile").hidden = true;
    document.querySelector("#user-list").hidden = false;
    document.querySelector("#users-more").hidden = !cursor;
    document.querySelector("#admin-user-back").hidden = true
});
document.querySelector("#referral-settings-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
        await request("/api/admin/coin-settings", "POST", {
            referralRewardNano: hfcToNano(form.get("rewardHfc"))
        });
        status.textContent = "Referral reward saved.";
        await loadReferrals();
    } catch (error) {
        status.textContent = error.message
    }
});
document.querySelector("#admin-terms-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
        await request("/api/admin/terms", "POST", {
            en: form.get("en"),
            uk: form.get("uk")
        });
        status.textContent = "Agreement saved in English and Ukrainian.";
    } catch (error) {
        status.textContent = error.message
    }
});
document.querySelector("#news-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
        await request("/api/admin/news", "POST", {
            id: form.get("id") || undefined,
            titleEn: form.get("titleEn"),
            textEn: form.get("textEn"),
            titleUk: form.get("titleUk"),
            textUk: form.get("textUk"),
            active: form.get("active") === "true"
        });
        status.textContent = "News saved.";
        event.currentTarget.reset();
        await loadNews();
    } catch (error) {
        status.textContent = error.message;
    }
});