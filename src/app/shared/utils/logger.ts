import { environment } from 'src/environments/environment';

export class Logger {
  public static log(message: string, ...optionalParams: any[]) {
    if (!environment.production) {
      console.log(`[LOG] ${message}`, ...optionalParams);
    }
  }

  public static warn(message: string, ...optionalParams: any[]) {
    if (!environment.production) {
      console.warn(`[WARN] ${message}`, ...optionalParams);
    }
  }

  public static error(message: string, ...optionalParams: any[]) {
    // Errors are always logged to console in all environments for diagnostic capability
    console.error(`[ERROR] ${message}`, ...optionalParams);
  }

  public static debug(message: string, ...optionalParams: any[]) {
    if (!environment.production) {
      console.debug(`[DEBUG] ${message}`, ...optionalParams);
    }
  }
}
