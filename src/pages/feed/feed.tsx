import { FC, useEffect } from 'react';
import { Preloader } from '@ui';
import { FeedUI } from '@ui-pages';
import { useDispatch, useSelector } from '../../services/store';
import { setFeed, getFeedOrders } from '../../services/slices/feedSlice';
import { WS_URL } from '../../utils/burger-api';

export const Feed: FC = () => {
  const dispatch = useDispatch();
  const orders = useSelector(getFeedOrders);

  useEffect(() => {
    const ws = new WebSocket(`${WS_URL}/orders/all`);
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.success) dispatch(setFeed(data));
    };
    return () => ws.close();
  }, [dispatch]);

  if (!orders.length) {
    return <Preloader />;
  }

  return <FeedUI orders={orders} handleGetFeeds={() => {}} />;
};
