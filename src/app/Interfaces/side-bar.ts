export interface SideBarItem {
  name: string;
  icon?: string;
  route?: string | any[];
  action?: () => void;
  exactMatch?: boolean;
  visible?: boolean;
}
