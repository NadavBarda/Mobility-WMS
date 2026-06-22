export interface WebUsbScaleConfig {
  filters?: any[];
}

export class WebUsbScale {
  private device: any = null;
  private isConnected = false;
  private readonly storageKey = 'webusb_scale_device';

  constructor(
    private config: WebUsbScaleConfig = {},
    private onWeight: (weight: number) => void,
    private onError: (error: string) => void,
    private onConnectionChange: (connected: boolean) => void
  ) {}

  /**
   * Checks if WebUSB is supported by the current browser.
   */
  static isSupported(): boolean {
    return typeof navigator !== 'undefined' && 'usb' in navigator;
  }

  /**
   * Attempts to connect to the WebUSB scale.
   * Checks localStorage first. If authorized device exists, connects automatically.
   * If not, prompts the user via requestDevice.
   */
  async connect(): Promise<void> {
    if (!WebUsbScale.isSupported()) {
      const errorMsg = 'WebUSB is not supported in this browser.';
      this.onError(errorMsg);
      throw new Error(errorMsg);
    }

    try {
      this.device = await this.getDevice();
      if (!this.device) {
        throw new Error('No device selected or available.');
      }

      await this.device.open();

      if (this.device.configuration === null) {
        await this.device.selectConfiguration(1);
      }

      const usbInterface = this.device.configuration.interfaces[0];
      await this.device.claimInterface(usbInterface.interfaceNumber);

      const inEndpoint = usbInterface.alternate.endpoints.find(
        (ep: any) => ep.direction === 'in' && ep.type === 'bulk'
      );

      if (!inEndpoint) {
        throw new Error('Could not find a valid IN endpoint on this device.');
      }

      // Save connection info to local storage
      localStorage.setItem(
        this.storageKey,
        JSON.stringify({ vendorId: this.device.vendorId, productId: this.device.productId })
      );

      this.isConnected = true;
      this.onConnectionChange(true);

      // Start the reading loop
      this.readLoop(inEndpoint.endpointNumber);
    } catch (err: any) {
      console.error('WebUSB Connection error:', err);
      this.onError(err.message || 'USB Connection failed');
      await this.disconnect();
      throw err;
    }
  }

  /**
   * Retrieves the WebUSB device. Checks authorized devices match stored storage info first,
   * otherwise requests permission from the user.
   */
  private async getDevice(): Promise<any> {
    const stored = localStorage.getItem(this.storageKey);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        const authorizedDevices = await (navigator as any).usb.getDevices();
        const matched = authorizedDevices.find(
          (d: any) => d.vendorId === parsed.vendorId && d.productId === parsed.productId
        );
        if (matched) {
          return matched;
        }
      } catch (e) {
        console.warn('Error reading or matching stored WebUSB device:', e);
      }
    }

    // Request new device permission (support any device if filters is omitted or empty)
    const requestOptions: any = {};
    if (this.config.filters && this.config.filters.length > 0) {
      requestOptions.filters = this.config.filters;
    } else {
      requestOptions.filters = [];
    }

    return await (navigator as any).usb.requestDevice(requestOptions);
  }

  /**
   * Continuous transferIn loop to read weight data.
   */
  private async readLoop(endpointNumber: number): Promise<void> {
    try {
      while (this.isConnected && this.device) {
        const result = await this.device.transferIn(endpointNumber, 64);
        if (result.data && result.data.byteLength > 0) {
          const text = new TextDecoder().decode(result.data);
          const cleanText = text.trim();
          if (cleanText && !isNaN(+cleanText)) {
            this.onWeight(+cleanText);
          }
        }
      }
    } catch (err: any) {
      console.error('Error during WebUSB read loop:', err);
      this.onError('Lost communication with scale.');
      await this.disconnect();
    }
  }

  /**
   * Cleans up WebUSB endpoints, claims, and closes the device connection.
   */
  async disconnect(): Promise<void> {
    this.isConnected = false;
    this.onConnectionChange(false);

    if (this.device) {
      try {
        const usbInterface = this.device.configuration?.interfaces[0];
        if (usbInterface && this.device.opened) {
          await this.device.releaseInterface(usbInterface.interfaceNumber);
        }
        if (this.device.opened) {
          await this.device.close();
        }
      } catch (e) {
        console.error('Error disconnecting WebUSB device:', e);
      } finally {
        this.device = null;
      }
    }
  }
}
