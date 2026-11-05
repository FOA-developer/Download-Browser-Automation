import { chromium } from "playwright";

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

export {
  movieboxAdapter
}