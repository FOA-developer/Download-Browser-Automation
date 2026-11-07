import { chromium } from "playwright";
import path from 'node:path';
import os from 'node:os';   
import fs from 'node:fs'

const movieboxAdapter = async (title) => {
  const browser = await chromium.launch();
  try{
    const page = await browser.newPage();
    await page.goto("https://videodownloader.site", {waitUntil : 'domcontentloaded'});
    await page.getByText('What\'s newBatch episodes').click();
    await page.getByRole('button').filter({ hasText: /^$/ }).nth(2).click();
    const search = page.getByRole('textbox', { name: 'Search video, movie, TV show' });
    await search.click();

    // creating the movie object
    const movie = {};

    movie.source = "moviebox"
    await search.fill(title);
    movie.title = title;
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    await page.locator('div[class*="group/card"]').filter({ has: page.locator('h3', { hasText: title }) }).nth(0).click();
    await page.getByRole('heading', { name: 'Select Quality' }).waitFor({ state: 'visible', timeout: 5000 });

    //checks if seasons exxists and returns the episodes avaailable for theh seasons
    const season = await page.getByRole('button', { name: 'Season' }).isVisible();
    if(season == true){

      //adding the seaason property aand making it an object  
      movie.season = {}
      await page.getByRole('button', { name: 'Season' }).click();
      const seasonDropdown = page.locator('div.animate-dropdown').filter({ has: page.getByRole('button', { name: /^season \d+$/i }) });
      const seasonAvailable =  await seasonDropdown.getByRole('button').allTextContents();
      const episode = await page.getByRole('heading', { name: 'Select Episode' }).isVisible();
        if(episode == true){

          // loops through the seasons and confirms how many episode is available
          for(const item of seasonAvailable){
            await page.getByRole('button', {name: item}).click();
            const active = await page.getByRole('button', {name: 'Season'}).locator('span').innerText();
          
            // confirms season selected
            if(active == item ){
              const episodesAvailable = await page.getByRole('button', { name: /^\d+$/ }).allTextContents();

              // creates the episodes array for that particular season selected 
              movie.season[item] = episodesAvailable;
            }
            await page.getByRole('button', { name: 'Season' }).click();
          }
        }
    }

    //checks for resolutions available for the movie 
    const resolutions= page.getByRole('button', { name: /^(360|480|720)p mp4/i });
    const resolutionsAvailable = await resolutions.allTextContents()
    movie.resolution = resolutionsAvailable;

    //checcks for available subtitles
    const subtitles = page.getByRole('button').filter({ hasText: /\d\s*KB$/i });
    const subtitleAvailble = await subtitles.allInnerTexts();
    movie.subtitles = subtitleAvailble

    return movie;

  }finally{
    await browser.close()
  }
  
}

const movieboxDownload = async (task) => {
  const browser = await chromium.launch();
  const downloadsDir = path.join(os.homedir(), 'Downloads', task.title);
  const randomTwoDigit = Math.floor(Math.random() * 90) + 10;

  try{
    // musing nodejs inbuilt file systeemt o create the file 
    fs.mkdirSync(downloadsDir, { recursive: true }); 
    
    const page = await browser.newPage();
    await page.goto("https://videodownloader.site", {waitUntil : "domcontentloaded"});
    await page.getByText('What\'s newBatch episodes').click();
    await page.getByRole('button').filter({ hasText: /^$/ }).nth(2).click();
    const search = page.getByRole('textbox', { name: 'Search video, movie, TV show' });
    await search.click();
    await search.fill(task.title);
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    await page.locator('div[class*="group/card"]').filter({ has: page.locator('h3', { hasText: task.title }) }).nth(0).click();
    await page.getByRole('heading', { name: 'Select Quality' }).waitFor({ state: 'visible', timeout: 5000 });
    
    // cheeck to know if the task is a standalone movie or series
    if("episode" in task){
      // automation to downloaod when it is a series  
      await page.getByRole('button', { name: 'Season' }).click()
      await page.getByRole('button', {name: task.season}).click()
      await page.getByRole('button', {name : task.episode}).click()
      const downloadPromise = page.waitForEvent('download');
      await page.getByRole('button', {name : task.resolution}).click()
      const download = await downloadPromise;
      const filename = download.suggestedFilename();
      const filePath = path.join(downloadsDir, filename)
      if (fs.existsSync(filePath)) {
        await download.saveAs(path.join(downloadsDir,`${randomTwoDigit}_${filename}`));
      } else {
        await download.saveAs(filePath);
      }
      

      if("subtitle" in task){
        const downloadPromiseSubtitle = page.waitForEvent('download');
        await page.getByRole('button', {name : task.subtitle}).click()
        const downloadSubtitle = await downloadPromiseSubtitle;
        const filenameSubtitle = downloadSubtitle.suggestedFilename();
        const subtitleName = `episode${task.episode}Subtitle_${filenameSubtitle}`;
        const subtitlePath = path.join(downloadsDir, subtitleName)
          if (fs.existsSync(subtitlePath)) {
            await downloadSubtitle.saveAs(path.join(downloadsDir,`${randomTwoDigit}_${subtitleName}`));
          } else {
            await downloadSubtitle.saveAs(subtitlePath);
          }
      }
    }else{
      // automationn to download when it's a standalone movie
      const downloadPromise = page.waitForEvent('download');
      await page.getByRole('button', {name : task.resolution}).click()
      const download = await downloadPromise;
      const filename = download.suggestedFilename();
      const filePath = path.join(downloadsDir, filename)
        if (fs.existsSync(filePath)) {
          await download.saveAs(path.join(downloadsDir, `${randomTwoDigit}_${filename}`));
        } else {
          await download.saveAs(filePath);
        }
      if("subtitle" in task){
        const downloadPromiseSubtitle = page.waitForEvent('download');
        await page.getByRole('button', {name: task.subtitle}).click();
        const downloadSubtitle = await downloadPromiseSubtitle;
        const filenameSubtitle = downloadSubtitle.suggestedFilename();
        const filePathSubtitle = path.join(downloadsDir, filenameSubtitle)
          if (fs.existsSync(filePathSubtitle)) {
            await downloadSubtitle.saveAs(path.join(downloadsDir, `${randomTwoDigit}_${filenameSubtitle}`));
          } else {
            await downloadSubtitle.saveAs(filePathSubtitle);
          }
      }
    }
  }finally{
    await browser.close()
  }
}


export {
  movieboxAdapter,
  movieboxDownload
}