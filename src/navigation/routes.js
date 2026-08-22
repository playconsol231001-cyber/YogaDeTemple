export const TAB_ROOTS = ['HomeMain', 'Notifications', 'BMI', 'ProfileMain'];
export const FLOATING_DRAWER_SCREENS = [];

export const DRAWER_ITEMS = [
  {icon: 'view-dashboard-outline', label: 'Dashboard', screen: 'MainTabs', params: {screen: 'Home', params: {screen: 'HomeMain'}}},
  {icon: 'account-alert-outline', label: 'Emergency Contacts', screen: 'Contacts'},
  {icon: 'calendar-check-outline', label: 'My Class Bookings', screen: 'Bookings'},
  {icon: 'lightbulb-outline', label: 'Yoga Tips', screen: 'Tips'},
  {icon: 'chat-outline', label: 'Support Chat', screen: 'Chat'},
  {icon: 'package-variant-closed', label: 'Video Packages', screen: 'Packages'},
  {icon: 'information-outline', label: 'About Us', screen: 'About'},
  {icon: 'shield-lock-outline', label: 'Privacy Policy', screen: 'Privacy'},
  {icon: 'file-document-outline', label: 'Terms & Conditions', screen: 'Terms'},
];

export function getFocusedRouteName(state) {
  if (!state) return null;
  const route = state.routes[state.index];
  if (route.state) return getFocusedRouteName(route.state);
  return route.name;
}

export function shouldShowDrawer(state) {
  const focused = getFocusedRouteName(state);
  return TAB_ROOTS.includes(focused);
}

export function shouldShowTabBar(state) {
  const focused = getFocusedRouteName(state);
  return TAB_ROOTS.includes(focused);
}
