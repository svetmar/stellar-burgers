import { FC, useEffect, useState } from 'react';
import { ProfileOrdersUI } from '@ui-pages';
import { TOrder } from '@utils-types';
import { WS_URL } from '../../utils/burger-api';
import { getCookie } from '../../utils/cookie';

export const ProfileOrders: FC = () => {
  const [orders, setOrders] = useState<TOrder[]>([]);

  useEffect(() => {
    const token = (getCookie('accessToken') || '').replace('Bearer ', '');
    const ws = new WebSocket(`${WS_URL}/orders?token=${token}`);
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.success) setOrders(data.orders);
    };
    return () => ws.close();
  }, []);

  return <ProfileOrdersUI orders={orders} />;
};
