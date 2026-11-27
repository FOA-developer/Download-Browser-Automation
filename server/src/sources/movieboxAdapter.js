import { chromium } from "playwright";
import CustomError from "../utils/customError.js";
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs'

const movieboxAdapter = async (title) => {
  const browser = await chromium.launch({headless:false});
  try {
    const page = await browser.newPage();

    // Error for bad internet connection 
    try{
      await page.goto("https://videodownloader.site", { waitUntil: 'domcontentloaded' });
    }catch{
      throw new CustomError(
        "Unable to connect to the internet",
        503,
        "NETWORK_ERROR"
      );
    }
   
    await page.getByRole('button').filter({ hasText: /^$/ }).nth(2).click();
    const search = page.getByRole('textbox', { name: 'Search video, movie, TV show' });
    await search.click();

    // creating the movie object
    const movie = {};

    movie.source = "moviebox"
    await search.fill(title);
    movie.title = title;
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    const chars = [...title].filter((c) => /[\p{L}\p{N}]/u.test(c));
    const pattern = new RegExp(chars.join('[^\\p{L}\\p{N}]*'), 'iu');

    // Error for when movie is not found on the source
    try{
      await page.locator('div[class*="group/card"]').filter({ has: page.locator('h3', { hasText: pattern }) }).nth(0).click();
    }catch(err){
      throw new CustomError(
        "Movie not available in the selected source....Always use the exact name as it is in the source",
        404,
        "MOVIE_NOT_FOUND"
      );
    }
    
    await page.getByRole('heading', { name: 'Select Quality' }).waitFor({state: 'visible', timeout: 10000});

    //checks if seasons exxists and returns the episodes avaailable for theh seasons
    const season = await page.getByRole('button', { name: 'Season' }).isVisible();
    if (season == true) {

      //adding the seaason property aand making it an object  
      movie.season = {}
      await page.getByRole('button', { name: 'Season' }).click();
      const seasonDropdown = page.locator('div.animate-dropdown').filter({ has: page.getByRole('button', { name: /^season \d+$/i }) });
      const seasonAvailable = await seasonDropdown.getByRole('button').allInnerTexts();
      const episode = await page.getByRole('heading', { name: 'Select Episode' }).isVisible();
      if (episode == true) {

        // loops through the seasons and confirms how many episode is available
        for (const item of seasonAvailable) {
          await page.getByRole('button', { name: item }).click();
          const active = await page.getByRole('button', { name: 'Season' }).locator('span').innerText();

          // confirms season selected
          if (active == item) {
            const episodesAvailable = await page.getByRole('button', { name: /^\d+$/ }).allInnerTexts();

            // creates the episodes array for that particular season selected 
            movie.season[item] = episodesAvailable;
          }
          await page.getByRole('button', { name: 'Season' }).click();
        }
      }
    }

    //checcks for available subtitles
    const subtitles = page.getByRole('button').filter({ hasText: /\d\s*KB$/i });
    const subtitleAvailble = await subtitles.allInnerTexts();
    movie.subtitles = subtitleAvailble

    return movie;

}catch(err){
    if (err.isOperational) {
      throw err;
    }
  
    throw new CustomError(
      "The selected source is not responding correctly. Please try again later.",
      502,
      "SOURCE_ERROR"
    );
} finally {
    await browser.close()
  }

}

const movieboxDownload = async (task, signal) => {

  let browser;
  const onAbort =  async() => {
    if (browser){
      browser.close().catch(console.error)
    }
  }

  signal.addEventListener("abort", onAbort, { once: true });
  

  const safeFolderName = task.title.replace(/[<>:"/\\|?*]/g, "");
  const downloadsDir = path.join(
    os.homedir(),
    "Downloads",
    safeFolderName
  );
  const randomTwoDigit = Math.floor(Math.random() * 90) + 10;

  try {
    signal.throwIfAborted();
    browser = await chromium.launch({ headless:false });
    
    signal.throwIfAborted();
    // musing nodejs inbuilt file systeemt o create the file 
    fs.mkdirSync(downloadsDir, { recursive: true });
    
    const page = await browser.newPage();
    await page.goto("https://videodownloader.site", { waitUntil: "domcontentloaded" });
    await page.getByRole('button').filter({ hasText: /^$/ }).nth(2).click();
    const search = page.getByRole('textbox', { name: 'Search video, movie, TV show' });
    await search.click();
    await search.fill(task.title);
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    const chars = [...task.title].filter((c) => /[\p{L}\p{N}]/u.test(c));
    const pattern = new RegExp(chars.join('[^\\p{L}\\p{N}]*'), 'iu');
    await page.locator('div[class*="group/card"]').filter({ has: page.locator('h3', { hasText: pattern }) }).nth(0).click();
    await page.getByRole('heading', { name: 'Select Quality' }).waitFor({state: 'visible', timeout: 10000});
    

    console.log('Done searching for the movie/series, now proceeding to download...');
    // cheeck to know if the task is a standalone movie or series
    if ("episode" in task) {
      // automation to downloaod when it is a series  
      await page.getByRole('button', { name: 'Season' }).click()
      await page.getByRole('button', { name: task.season }).click()
      const active = await page.getByRole('button', { name: 'Season' }).locator('span').innerText();
      
      // confirms season selected 
      if (active == task.season) {
        await page.getByRole('button', { name: task.episode, exact: true }).click()

        console.log(`${active} is selcted`)
        await page.waitForTimeout(1000)
        const resolution = await resolutionselector(page);
        const downloadPromise = page.waitForEvent('download');
        await page.getByRole('button', { name: resolution }).click();
        console.log('Download has started')
        const download = await downloadPromise;
        const filename = download.suggestedFilename();
        const safeTitle = filename.replace(/[<>:"/\\|?*]/g, "");
        const filePath = path.join(downloadsDir, safeTitle)
        if (fs.existsSync(filePath)) {
          await download.saveAs(path.join(downloadsDir, `${randomTwoDigit}_${safeTitle}`));
        } else {
          await download.saveAs(filePath);
        }
  
  
        if ("subtitle" in task) {
          // Whatever the user picks (e.g. from a dropdown):

          const selected = task.subtitle;
          await page.getByRole('button', { name: 'Season' }).click()
          const seasonDropdown = page.locator('div.animate-dropdown');
          await seasonDropdown.getByRole('button', {
            name: task.season,
            exact: true
          }).click();

          const active = await page.getByRole('button', { name: 'Season' }).locator('span').innerText();
          
          // confirms season selected 
          if (active == task.season) {
            await page.waitForTimeout(1000)
            await page.getByRole('button', { name: task.episode, exact: true }).click()
            console.log(`${active} is selcted`)
      
              // Extract just the consistent part (everything before the newline)
              const langName = selected.split('\n')[0];
              const subtitleBtn = page.getByRole('button').filter({
                hasText: new RegExp(`^${langName}`, 'i')
              });
              await page.waitForTimeout(500)
              const downloadPromiseSubtitle = page.waitForEvent('download');
              await subtitleBtn.click()
              const downloadSubtitle = await downloadPromiseSubtitle;
              console.log('subtitle download has started')
              const ext = path.extname(downloadSubtitle.suggestedFilename());
              const safeSubtitle = task.title.replace(/[<>:"/\\|?*]/g, "");
              const subtitleName = `${safeSubtitle}-${task.season}-Episode${task.episode}-${langName}${ext}`;
              const subtitlePath = path.join(downloadsDir, subtitleName)
              if (fs.existsSync(subtitlePath)) {
                await downloadSubtitle.saveAs(path.join(downloadsDir, `${randomTwoDigit}_${subtitleName}`));
              } else {
                await downloadSubtitle.saveAs(subtitlePath);
                console.log("subtitle done downloading")
              }
          }
        }
      }
    
    } else {
      // automationn to download when it's a standalone movie
      const resolution = await resolutionselector(page);
      const downloadPromise = page.waitForEvent('download');
      await page.getByRole('button', { name: resolution }).click();
      const download = await downloadPromise;
      const filename = download.suggestedFilename();
      const safeTitle = filename.replace(/[<>:"/\\|?*]/g, "");
      const filePath = path.join(downloadsDir, safeTitle)
      if (fs.existsSync(filePath)) {
        await download.saveAs(path.join(downloadsDir, `${randomTwoDigit}_${safeTitle}`));
      } else {
        await download.saveAs(filePath);
      }
      if ("subtitle" in task) {
        const downloadPromiseSubtitle = page.waitForEvent('download');
        await page.getByRole('button', { name: task.subtitle }).click();
        const downloadSubtitle = await downloadPromiseSubtitle;
        const filenameSubtitle = downloadSubtitle.suggestedFilename();
        const safesubtitle = filenameSubtitle.replace(/[<>:"/\\|?*]/g, "");
        const filePathSubtitle = path.join(downloadsDir, safesubtitle)
        if (fs.existsSync(filePathSubtitle)) {
          await downloadSubtitle.saveAs(path.join(downloadsDir, `${randomTwoDigit}_${safesubtitle}`));
        } else {
          await downloadSubtitle.saveAs(filePathSubtitle);
        }
      }
    }
  } finally {
    signal.removeEventListener("abort", onAbort);
    if (browser){
      await browser.close().catch(console.error)
    }
  }
}

const resolutionselector = async (page) => {
  //checks for resolutions available for the episode and selects the higher quality

  const resolutions = page.getByRole('button', { name: /^(360|480|720)p mp4/i });
  const resolutionsAvailable = await resolutions.allInnerTexts()
  const firstChoice = resolutionsAvailable.some(f => f.includes('720P'));
  const secondChoice = resolutionsAvailable.some(f => f.includes('480P'));

  // Step 2: only if confirmed, get the index
  if (firstChoice) {
    const index = resolutionsAvailable.findIndex(f => f.includes('720P'));
    return resolutionsAvailable[index];
  } else if (secondChoice) {
    const index = resolutionsAvailable.findIndex(f => f.includes('480P'));
    return resolutionsAvailable[index];
  } else {
    const index = resolutionsAvailable.findIndex(f => f.includes('360P'));
    return resolutionsAvailable[index];
  }
}


export {
  movieboxAdapter,
  movieboxDownload
}