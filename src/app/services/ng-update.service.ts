import { Injectable } from '@angular/core';
import { SwUpdate } from '@angular/service-worker';

@Injectable({
	providedIn: 'root',
})
export class NgUpdateService {
	isNewVersionDetected = false;
	isUpdateReadyAndInstalled = false;
	hasVersionUpdateFailed = false;

	constructor(public updates: SwUpdate) {
		updates.versionUpdates.subscribe(evt => {
			switch (evt.type) {
				case 'VERSION_DETECTED':
					console.log(`Downloading new app version: ${evt.version.hash}`);
					this.isNewVersionDetected = true;
					this.isUpdateReadyAndInstalled = false;
					this.hasVersionUpdateFailed = false;
					break;
				case 'VERSION_READY':
					console.log(`Current app version: ${evt.currentVersion.hash}`);
					console.log(`New app version ready for use: ${evt.latestVersion.hash}`);
					this.isNewVersionDetected = false;
					this.isUpdateReadyAndInstalled = true;
					this.hasVersionUpdateFailed = false;
					setTimeout(() => {
						if (location.pathname.includes('home') || location.pathname.includes('login')) {
							window.location.reload();
						}
					}, 1000);
					break;
				case 'VERSION_INSTALLATION_FAILED':
					console.log(`Failed to install app version '${evt.version.hash}': ${evt.error}`);
					this.isNewVersionDetected = false;
					this.isUpdateReadyAndInstalled = false;
					this.hasVersionUpdateFailed = true;
					break;
			}
		});
	}

	checkNewVersion() {
		this.isNewVersionDetected = false;
		this.isUpdateReadyAndInstalled = false;
		this.hasVersionUpdateFailed = false;
		this.updates.checkForUpdate();
	}
}
