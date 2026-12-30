import { useCallback, useEffect, useRef, useState } from 'react';
import { api, uploadFile } from './api';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Toast from './components/Toast';
import LiveOrders from './pages/LiveOrders';
import Restaurants from './pages/Restaurants';
import RestaurantDetail from './pages/RestaurantDetail';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import { usePolling, useToast } from './lib/hooks';

export default function App() {
  const [page, setPage] = useState('orders');
  const [focusMenu, setFocusMenu] = useState(false);
  const [restaurants, setRestaurants] = useState([]);
  const [restaurantFilter, setRestaurantFilter] = useState('all');
  const [selectedRestaurantId, setSelectedRestaurantId] = useState(null);
  const [newOrderCount, setNewOrderCount] = useState(0);
  const { toast, notify, dismiss } = useToast(5000);
  const previousOrderIds = useRef(null);
  const lastPollError = useRef(null);
  const workspaceRef = useRef(null);

  const request = useCallback((path, options = {}) => api(path, {
    ...options
  }), []);

  const upload = useCallback(file => uploadFile(file), []);
  const fetchOrders = useCallback(() => request('/orders'), [request]);
  const poll = usePolling(fetchOrders, 10000, true);

  useEffect(() => {
    if (!poll.lastError || poll.lastError.status === 401) {
      lastPollError.current = null;
      return;
    }
    const message = poll.lastError.message || 'Unable to refresh orders.';
    if (lastPollError.current !== message) notify(message);
    lastPollError.current = message;
  }, [notify, poll.lastError]);

  useEffect(() => {
    request('/restaurants')
      .then(setRestaurants)
      .catch(error => {
        if (error.status !== 401) notify(error.message || 'Unable to load restaurants.');
      });
  }, [notify, request]);

  useEffect(() => {
    const orders = poll.data;
    if (poll.loading || !poll.lastUpdated) return;
    if (previousOrderIds.current === null) {
      previousOrderIds.current = new Set(orders.map(order => order._id));
      return;
    }
    const nextIds = new Set(orders.map(order => order._id));
    const added = orders.filter(order => !previousOrderIds.current.has(order._id)).length;
    if (added > 0) setNewOrderCount(count => count + added);
    previousOrderIds.current = nextIds;
  }, [poll.data, poll.lastUpdated, poll.loading]);

  function navigate(nextPage) {
    if (nextPage === 'menu') {
      const restaurantId = selectedRestaurantId || restaurants[0]?._id;
      if (!restaurantId) {
        notify('Add a restaurant before managing its menu.');
        setPage('restaurants');
        return;
      }
      setSelectedRestaurantId(restaurantId);
      setRestaurantFilter(restaurantId);
      setPage('menu');
      return;
    }
    setPage(nextPage);
  }

  function updateRestaurant(updated) {
    setRestaurants(current => current.map(restaurant => restaurant._id === updated._id
      ? { ...restaurant, ...updated }
      : restaurant));
  }

  function removeRestaurant(id) {
    setRestaurants(current => current.filter(restaurant => restaurant._id !== id));
    if (selectedRestaurantId === id) setSelectedRestaurantId(null);
    if (restaurantFilter === id) setRestaurantFilter('all');
    if (page === 'restaurant-detail' || page === 'menu') setPage('restaurants');
  }

  function changeRestaurantFilter(id) {
    setRestaurantFilter(id);
    if (page === 'menu' || page === 'restaurant-detail') {
      if (id === 'all') {
        setSelectedRestaurantId(null);
        setPage('restaurants');
      } else {
        setSelectedRestaurantId(id);
      }
    }
  }

  const selectedRestaurant = restaurants.find(restaurant => restaurant._id === selectedRestaurantId) || null;
  const lastUpdated = poll.lastUpdated;
  const connected = Boolean(poll.connected);
  const now = Date.now();

  function clearNewOrders() {
    setNewOrderCount(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    workspaceRef.current?.scrollTo?.({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="app-shell">
      <Sidebar page={page} onNavigate={navigate} />
      <div className="app-main">
        <TopBar
          page={page}
          restaurants={restaurants}
          selectedRestaurantId={restaurantFilter}
          onRestaurantChange={changeRestaurantFilter}
          connected={connected}
          lastUpdated={lastUpdated}
          newCount={newOrderCount}
          onClearNew={clearNewOrders}
        />
        <main className="workspace" ref={workspaceRef}>
          {page === 'orders' && (
            <LiveOrders
              orders={poll.data}
              setOrders={poll.setData}
              restaurantId={restaurantFilter}
              request={request}
              notify={notify}
              now={now}
              loading={poll.loading}
            />
          )}
          {page === 'restaurants' && (
            <Restaurants
              restaurants={restaurants}
              setRestaurants={setRestaurants}
              request={request}
              upload={upload}
              notify={notify}
              onDeleteRestaurant={removeRestaurant}
              onSelectRestaurant={(id, openMenu = false) => {
                setSelectedRestaurantId(id);
                setRestaurantFilter(id);
                setFocusMenu(Boolean(openMenu));
                setPage('restaurant-detail');
              }}
            />
          )}
          {page === 'restaurant-detail' && selectedRestaurant && (
            <RestaurantDetail
              restaurant={selectedRestaurant}
              focusMenu={focusMenu}
              onBack={() => { setFocusMenu(false); setPage('restaurants'); }}
              onUpdate={updateRestaurant}
              onDelete={removeRestaurant}
              request={request}
              upload={upload}
              notify={notify}
            />
          )}
          {page === 'menu' && selectedRestaurant && (
            <RestaurantDetail
              restaurant={selectedRestaurant}
              focusMenu={true}
              onBack={() => { setFocusMenu(false); setPage('restaurants'); }}
              onUpdate={updateRestaurant}
              onDelete={removeRestaurant}
              request={request}
              upload={upload}
              notify={notify}
            />
          )}
          {page === 'reports' && <Reports orders={poll.data} restaurantId={restaurantFilter} />}
          {(page === 'menu' || page === 'restaurant-detail') && !selectedRestaurant && (
            <div className="workspace-empty">
              <p>No restaurant selected.</p>
              <button className="button button-primary" onClick={() => setPage('restaurants')}>Choose a restaurant</button>
            </div>
          )}
        </main>
      </div>
      <Toast toast={toast} onDismiss={dismiss} />
    </div>
  );
}
