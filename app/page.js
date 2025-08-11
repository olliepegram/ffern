'use client';
import { useState, useEffect } from 'react';

export default function CustomerServiceDashboard() {
	const [data, setData] = useState(null);
	const [searchTerm, setSearchTerm] = useState('');
	const [selectedCustomer, setSelectedCustomer] = useState(null);
	const [filteredUsers, setFilteredUsers] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);

	useEffect(() => {
		fetch('/api/user-details')
			.then((res) => {
				if (!res.ok) {
					throw new Error(`HTTP error! status: ${res.status}`);
				}
				return res.json();
			})
			.then((data) => {
				setData(data);
				setLoading(false);
			})
			.catch((err) => {
				setError(err.message);
				setLoading(false);
			});
	}, []);

	useEffect(() => {
		if (!data || !data.users) return setFilteredUsers([]);
		setFilteredUsers(
			searchTerm
				? data.users.filter((customer) =>
						[
							customer.email,
							customer.first_name,
							customer.last_name,
							customer.user_uuid,
						].some((field) =>
							field?.toLowerCase().includes(searchTerm.toLowerCase())
						)
				  )
				: data.users
		);
	}, [data, searchTerm]);

	const getName = (customer) => `${customer.first_name} ${customer.last_name}`;

	if (loading) {
		return (
			<div className='p-6'>
				<h1 className='text-xl font-bold mb-4'>Customer Service Dashboard</h1>
				<div>Loading...</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className='p-6'>
				<h1 className='text-xl font-bold mb-4'>Customer Service Dashboard</h1>
				<div className='text-red-500'>Error: {error}</div>
			</div>
		);
	}

	return (
		<div className='p-6'>
			<h1 className='text-xl font-bold mb-4'>Customer Service Dashboard</h1>

			<input
				type='text'
				placeholder='Search customers...'
				value={searchTerm}
				onChange={(e) => setSearchTerm(e.target.value)}
				className='w-full p-2 border mb-4'
			/>

			<div className='grid grid-cols-2 gap-8'>
				<div>
					<h2 className='font-bold mb-2'>Customers</h2>
					{filteredUsers.map((customer) => (
						<div
							key={customer.id}
							onClick={() => setSelectedCustomer(customer)}
							className='p-2 border-b cursor-pointer'
						>
							<div className='font-medium'>{getName(customer)}</div>
							<div className='text-sm'>{customer.email}</div>
						</div>
					))}
				</div>

				{selectedCustomer && (
					<div>
						<h2 className='font-bold mb-2'>Customer Details</h2>
						<div className='mb-4'>
							<div>Name: {getName(selectedCustomer)}</div>
							<div>Email: {selectedCustomer.email}</div>
							<div>UUID: {selectedCustomer.user_uuid}</div>
							<div>
								Created:{' '}
								{new Date(selectedCustomer.created_at).toLocaleDateString()}
							</div>
						</div>

						<h3 className='font-bold mb-2'>Orders</h3>
						{data?.orders
							?.filter((item) => item.user_id === selectedCustomer.id)
							?.map((order) => (
								<div
									key={order.id}
									className='border-b pb-2 mb-2'
								>
									<div>Order {order.shopify_order_name}</div>
									<div>{new Date(order.created_at).toLocaleDateString()}</div>
									<div
										className={
											order.fulfillment_status === 'FULFILLED'
												? 'text-green-500'
												: 'text-black'
										}
									>
										Status: {order.fulfillment_status}
									</div>
									{order.tracking_number && (
										<div>Tracking: {order.tracking_number}</div>
									)}
								</div>
							)) || <div>No orders found</div>}
					</div>
				)}
			</div>
		</div>
	);
}
