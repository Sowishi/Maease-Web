function Orders() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Orders</h1>
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            <tr>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#ORD-001</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">John Doe</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">2024-01-15</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">$99.99</td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">Completed</span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button className="text-orange-600 hover:text-orange-900">View</button>
              </td>
            </tr>
            <tr>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#ORD-002</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Jane Smith</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">2024-01-14</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">$149.99</td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">Pending</span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button className="text-orange-600 hover:text-orange-900">View</button>
              </td>
            </tr>
            <tr>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#ORD-003</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Bob Johnson</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">2024-01-13</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">$79.99</td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">Processing</span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button className="text-orange-600 hover:text-orange-900">View</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Orders

