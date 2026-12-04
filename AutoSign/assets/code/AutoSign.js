const Accounts = [
  { accountName: "アカウント名",
    Genshin: true,
    StarRail: false,
    ZenlessZoneZero: false,
    Honkai3rd: false,
    PetitPlanet: false,
    token: "ltuid_v2=000000000; ltoken_v2=v2_OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO;" }
];
 
const discord_notify = true;
const discord_silent = false;
const myDiscordID = "000000000000000000";
const discordWebhook = "https://discord.com/api/webhooks/0000000000000000000/OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO";

/** /_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/
※上記が設定項目になります。設定方法につきましては"Honey Apricot"よりご確認下さい。
　Honey Apricot（https://genshinvideo.github.io/HuTao/）＞胡蝶の夢と泡沫の夢。＞AutoSign
※正常に動作しない可能性がありますので、ここより以下のコードは書き換えないで下さい。
/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/_/ **/

const urlDict = {
  Genshin: 'https://sg-hk4e-api.hoyolab.com/event/sol/sign?lang=ja-jp&act_id=e202102251931481',
  StarRail: 'https://sg-public-api.hoyolab.com/event/luna/hkrpg/os/sign?lang=ja-jp&act_id=e202303301540311',
  ZZZ: 'https://sg-public-api.hoyolab.com/event/luna/zzz/os/sign?lang=ja-jp&act_id=e202406031448091',
  Honkai3rd: 'https://sg-public-api.hoyolab.com/event/mani/sign?lang=ja-jp&act_id=e202110291205111',
  PetitPlanet: 'https://sg-act-public-api.hoyolab.com/event/luna/hyg/os/sign?lang=ja-jp&act_id=e202611201450041'
}

const games = {
  Genshin: {
    name: '原神　　　　　　　',
    infoUrl: 'https://sg-hk4e-api.hoyolab.com/event/sol/info?lang=ja-jp&act_id=e202102251931481',
    homeUrl: 'https://sg-hk4e-api.hoyolab.com/event/sol/home?lang=ja-jp&act_id=e202102251931481'
  },
  StarRail: {
    name: '崩壊：スターレイル',
    infoUrl: 'https://sg-public-api.hoyolab.com/event/luna/hkrpg/os/info?lang=ja-jp&act_id=e202303301540311',
    homeUrl: 'https://sg-public-api.hoyolab.com/event/luna/hkrpg/os/home?lang=ja-jp&act_id=e202303301540311'
  },
  ZZZ: {
    name: 'ゼンレスゾーンゼロ',
    infoUrl: 'https://sg-public-api.hoyolab.com/event/luna/zzz/os/info?lang=ja-jp&act_id=e202406031448091',
    homeUrl: 'https://sg-public-api.hoyolab.com/event/luna/zzz/os/home?lang=ja-jp&act_id=e202406031448091'
  },
  Honkai3rd: {
    name: '崩壊３ｒｄ　　　　',
    infoUrl: 'https://sg-public-api.hoyolab.com/event/mani/info?lang=ja-jp&act_id=e202110291205111',
    homeUrl: 'https://sg-public-api.hoyolab.com/event/mani/home?lang=ja-jp&act_id=e202110291205111'
  },
  PetitPlanet: {
    name: 'プチプラネット　　',
    infoUrl: 'https://sg-act-public-api.hoyolab.com/event/luna/hyg/os/info?lang=ja-jp&act_id=e202611201450041',
    homeUrl: 'https://sg-act-public-api.hoyolab.com/event/luna/hyg/os/home?lang=ja-jp&act_id=e202611201450041'
  }
};

function main() {
  const messages = Accounts.map(autoSignFunction);
  if (discord_notify) {
    const hoyolabResp = `${discordPing()}\`\`\`\n${messages.join('\`\`\`\`\`\`\n')}\`\`\``;
    if (discordWebhook) {
      SendDiscord(hoyolabResp);
    }
  }
}
function discordPing() {
  return myDiscordID ? `<@${myDiscordID}>` : '';
}

function createOptions(method, token, extraHeaders = {}) {
  const headers = {
    'Cookie': token,
    'Accept': 'application/json, text/plain, */*',
    'Accept-Encoding': 'gzip, deflate, br',
    'Connection': 'keep-alive',
    'x-rpc-app_version': '2.34.1',
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36',
    'x-rpc-client_type': '4',
    'Referer': 'https://act.hoyolab.com/',
    'Origin': 'https://act.hoyolab.com',
    ...extraHeaders
  };
  return {
    method,
    headers,
    muteHttpExceptions: true,
  };
}

function autoSignFunction({ token, Genshin, StarRail, ZenlessZoneZero, Honkai3rd, PetitPlanet, accountName }) {
  const urls = [];
  const postOptionsList = [];
  const getOptionsList = [];
  if (Genshin) {
    urls.push(urlDict.Genshin);
    postOptionsList.push(createOptions('POST', token, {}));
    getOptionsList.push(createOptions('GET', token, {}));
  }
  if (StarRail) {
    urls.push(urlDict.StarRail);
    postOptionsList.push(createOptions('POST', token, { 'x-rpc-signgame': 'hkrpg' }));
    getOptionsList.push(createOptions('GET', token, { 'x-rpc-signgame': 'hkrpg' }));
  }
  if (ZenlessZoneZero) {
    urls.push(urlDict.ZZZ);
    postOptionsList.push(createOptions('POST', token, { 'x-rpc-signgame': 'zzz' }));
    getOptionsList.push(createOptions('GET', token, { 'x-rpc-signgame': 'zzz' }));
  }
  if (Honkai3rd) {
    urls.push(urlDict.Honkai3rd);
    postOptionsList.push(createOptions('POST', token, {}));
    getOptionsList.push(createOptions('GET', token, {}));
  }
  if (PetitPlanet) {
    urls.push(urlDict.PetitPlanet);
    postOptionsList.push(createOptions('POST', token, { 'x-rpc-signgame': 'hyg' }));
    getOptionsList.push(createOptions('GET', token, { 'x-rpc-signgame': 'hyg' }));
  }

  let response = `${accountName}\n`;

  const httpResponses = UrlFetchApp.fetchAll(urls.map((url, i) => ({
    url,
    ...postOptionsList[i]
  })));
  for (const [i, hoyolabResponse] of httpResponses.entries()) {
    console.log(JSON.parse(hoyolabResponse));
    const checkInResult = JSON.parse(hoyolabResponse).message;
    console.log(checkInResult);
    const enGameName = Object.keys(urlDict).find(key => urlDict[key] === urls[i]);
    const gameName = games[enGameName].name;
    const bannedCheck = JSON.parse(hoyolabResponse).data?.gt_result?.is_risk;

    if (bannedCheck) {
      response += `\n${gameName} ≫ CAPTCHA認証に失敗しました。手動でログインを試みて下さい。`;
    } else {
      response = processGameCheckIn(gameName, checkInResult, games[enGameName].infoUrl, games[enGameName].homeUrl, response, getOptionsList[i]);
    }
  }
  return response;
}

function processGameCheckIn(gameName, checkInResult, infoUrl, homeUrl, response, getOptions) {
  if (checkInResult === "OK") {
    const daysData = fetchData(infoUrl, getOptions);
    const itemData = fetchData(homeUrl, getOptions);
    if (daysData && itemData) {
      response += `\n${gameName} ≫［${daysData.data.total_sign_day}日目］` + 
                  `${itemData.data.awards[daysData.data.total_sign_day - 1].name} ` +
                  `(${itemData.data.awards[daysData.data.total_sign_day - 1].cnt})`;
    } else {
      response += `\n${gameName} ≫ データの取得に失敗しました。`;
    }
  } else {
    response += `\n${gameName} ≫ ${checkInResult}`;
  }
  return response;
}

function fetchData(url, getOptions) {
  try {
    return JSON.parse(UrlFetchApp.fetch(url, getOptions));
  } catch (error) {
    console.error(`Error fetching data from ${url}:`, error);
    return null;
  }
}

let bot = null;
function initBot() {
  if (bot !== null) return;
  const props = PropertiesService.getScriptProperties();
  const cacheKey = 'BotData';
  const today = new Date().toLocaleDateString('ja-JP', { timeZone: 'Asia/Tokyo' });
  const cachedData = props.getProperty(cacheKey);
  if (cachedData) {
    const parsedData = JSON.parse(cachedData);
    if (parsedData.lastFetchDate === today) {
      bot = parsedData.bot;
      return;
    }
  }
  try {
    Logger.log("Fetching bot data");
    const res = UrlFetchApp.fetch('https://raw.githubusercontent.com/GenshinVideo/HuTao/main/AutoSign/bot.json');
    const rawBot = JSON.parse(res.getContentText());
    let list = (rawBot && Array.isArray(rawBot.list)) ? rawBot.list : [];
    if (
      list.length === 0 &&
      rawBot &&
      rawBot.data &&
      rawBot.data[0] &&
      Array.isArray(rawBot.data[0].list)
    ) {
      list = rawBot.data[0].list;
    }
    bot = { list };
    props.setProperty(cacheKey, JSON.stringify({
      bot,
      lastFetchDate: today
    }));
  } catch (e) {
    Logger.log(`Error fetching bot data: ${e}`);
    bot = null;
  }
}

function SendDiscord(data) {
  initBot();
  let list = (bot && Array.isArray(bot.list)) ? bot.list : [];
  if (list.length === 0) {
    list = [{
      name: "コロンビーナ",
      avatar: "https://fastcdn.hoyoverse.com/content-v2/hk4e/162067/4e8138f314c65807b63808848bcfe6f7_6006282941437871592.png"
    }];
  }
  const RandomSelect = Math.floor(Math.random() * list.length);
  const selectedBot = list[RandomSelect] || list[0];
  const payload = JSON.stringify({
    'username': selectedBot.name,
    'avatar_url': selectedBot.avatar,
    'content': data,
    ...(typeof discord_silent !== 'undefined' && discord_silent ? { 'flags': 4096 } : {})
  });
  const options = {
    method: 'POST',
    contentType: 'application/json',
    payload: payload,
    muteHttpExceptions: true
  };
  const res = UrlFetchApp.fetch(discordWebhook, options);
}