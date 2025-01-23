// const puppeteer = require('puppeteer');
import puppeteer from 'puppeteer';
import { developmentURL, loginDetails, viewports } from './dev-constants';

const homepages = viewports.map(viewport => takeScreenshotOfHomePage(viewport));

for await (const homepage of homepages) {
	console.log('Screenshot taken:', homepage);
}

// normal flow

async function takeScreenshotOfLogin(viewport) {
	const browser = await puppeteer.launch({ defaultViewport: viewport });
	const page = await browser.newPage();
	await page.goto(developmentURL);
	await page.screenshot({ path: `screenshot-${viewport.width}x${viewport.height}.png` });
	await browser.close();
	return `screenshot-${viewport.width}x${viewport.height}.png`;
}

async function takeScreenshotOfHomePage(viewport) {
	const browser = await puppeteer.launch({ defaultViewport: viewport });
	const page = await browser.newPage();
	await page.goto(developmentURL);
	await page.screenshot({ path: `home-${viewport.width}x${viewport.height}.png` });
	await browser.close();
	return `screenshot-${viewport.width}x${viewport.height}.png`;
}

async function login(page) {
	const { companyNum, user, password } = loginDetails;
	await page.goto(developmentURL);
	await page.type('input[name="username"]', companyNum);
	await page.type('input[name="username"]', user);
	await page.type('input[name="password"]', password);
	await page.click('button[type="submit"]');
	await page.waitForNavigation();
	return page;
}
