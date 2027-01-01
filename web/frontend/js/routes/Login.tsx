import React from "react";
import { AppLayout } from "../layouts/AppLayout";
import LoginDialog from "../ui/LoginDialog";
import { RouteComponentProps } from '../routes';

type LoginRouteData = {
  next: string;
};

function getSafeNextPath(value: unknown) {
  if (typeof value !== 'string' || !value.startsWith('/')) {
    return '/';
  }
  try {
    const url = new URL(value, 'https://animeta.invalid');
    if (url.origin !== 'https://animeta.invalid') {
      return '/';
    }
    if (url.pathname === '/login' || url.pathname.startsWith('/login/')) {
      return '/';
    }
    return url.pathname + url.search + url.hash;
  } catch {
    return '/';
  }
}

export default AppLayout.wrap({
  component: ({ data }: RouteComponentProps<LoginRouteData>) => <LoginDialog next={data.next} />,
  load: async ({ query }) => ({ next: getSafeNextPath(query.next) }),
  renderTitle: () => '로그인',
});
