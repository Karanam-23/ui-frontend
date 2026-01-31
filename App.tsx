import React, { useState } from 'react';
import { LandingPage } from './components/LandingPage';
import { FarmerDashboard } from './components/FarmerDashboard';
import { ConsumerDashboard } from './components/ConsumerDashboard';
import { OrderConfirmation } from './components/OrderConfirmation';
import { DeliveryTracking } from './components/DeliveryTracking';

export type Category = 'Vegetables' | 'Fruits' | 'Grains' | 'Pulses' | 'Seeds';
export type Unit = 'per kg' | 'per pack';

export interface Produce {
  id: string;
  farmerId: string;
  farmerName: string;
  category: Category;
  productName: string;
  price: number;
  unit: Unit;
  quantity: number;
  harvestDate: string;
  preOrder: boolean;
}

export interface Order {
  id: string;
  produceId: string;
  produce: Produce;
  quantity: number;
  deliveryDate: string;
  deliveryTime: string;
  paymentMethod: 'UPI' | 'COD';
  status: 'Packed' | 'Out for Delivery' | 'Delivered';
  totalAmount: number;
  consumerId: string;
  farmerId: string;
}

type View = 'landing' | 'farmer' | 'consumer' | 'orderConfirmation' | 'deliveryTracking';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('landing');
  const [currentUser, setCurrentUser] = useState<{ id: string; name: string; role: 'farmer' | 'consumer' } | null>(null);
  const [produceList, setProduceList] = useState<Produce[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);

  const handleRoleSelect = (role: 'farmer' | 'consumer') => {
    // Mock user creation
    const user = {
      id: `${role}-${Date.now()}`,
      name: role === 'farmer' ? 'Farmer User' : 'Consumer User',
      role
    };
    setCurrentUser(user);
    setCurrentView(role);
  };

  const handleAddProduce = (produce: Omit<Produce, 'id' | 'farmerId' | 'farmerName'>) => {
    if (!currentUser) return;
    
    const newProduce: Produce = {
      ...produce,
      id: `produce-${Date.now()}`,
      farmerId: currentUser.id,
      farmerName: currentUser.name
    };
    
    setProduceList([...produceList, newProduce]);
  };

  const handlePlaceOrder = (order: Omit<Order, 'id' | 'status' | 'consumerId'>) => {
    if (!currentUser) return;
    
    const newOrder: Order = {
      ...order,
      id: `order-${Date.now()}`,
      status: 'Packed',
      consumerId: currentUser.id
    };
    
    setOrders([...orders, newOrder]);
    setCurrentOrder(newOrder);
    setCurrentView('orderConfirmation');
  };

  const handleViewTracking = (order: Order) => {
    setCurrentOrder(order);
    setCurrentView('deliveryTracking');
  };

  const handleBackToLanding = () => {
    setCurrentView('landing');
    setCurrentUser(null);
  };

  const handleBackToConsumer = () => {
    setCurrentView('consumer');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {currentView === 'landing' && (
        <LandingPage onRoleSelect={handleRoleSelect} />
      )}
      
      {currentView === 'farmer' && currentUser && (
        <FarmerDashboard
          user={currentUser}
          produceList={produceList.filter(p => p.farmerId === currentUser.id)}
          orders={orders.filter(o => o.farmerId === currentUser.id)}
          onAddProduce={handleAddProduce}
          onBackToLanding={handleBackToLanding}
        />
      )}
      
      {currentView === 'consumer' && currentUser && (
        <ConsumerDashboard
          produceList={produceList}
          onPlaceOrder={handlePlaceOrder}
          onBackToLanding={handleBackToLanding}
        />
      )}
      
      {currentView === 'orderConfirmation' && currentOrder && (
        <OrderConfirmation
          order={currentOrder}
          onViewTracking={() => handleViewTracking(currentOrder)}
          onBackToConsumer={handleBackToConsumer}
        />
      )}
      
      {currentView === 'deliveryTracking' && currentOrder && (
        <DeliveryTracking
          order={currentOrder}
          onBackToConsumer={handleBackToConsumer}
        />
      )}
    </div>
  );
}
