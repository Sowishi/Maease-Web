function Analytics() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Analytics</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Sales Overview</h2>
          <div className="h-64 bg-gradient-to-br from-orange-50 to-amber-50 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <span className="text-6xl mb-4 block">📊</span>
              <p className="text-gray-600">Sales chart will be displayed here</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">User Growth</h2>
          <div className="h-64 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <span className="text-6xl mb-4 block">📈</span>
              <p className="text-gray-600">User growth chart will be displayed here</p>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Top Products</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-4">
              <span className="text-3xl">🌽</span>
              <div>
                <p className="font-medium text-gray-800">Premium Corn</p>
                <p className="text-sm text-gray-500">456 units sold</p>
              </div>
            </div>
            <span className="text-lg font-bold text-orange-600">$6,834</span>
          </div>
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-4">
              <span className="text-3xl">🌽</span>
              <div>
                <p className="font-medium text-gray-800">Corn Bundle</p>
                <p className="text-sm text-gray-500">234 units sold</p>
              </div>
            </div>
            <span className="text-lg font-bold text-orange-600">$5,847</span>
          </div>
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-4">
              <span className="text-3xl">🌽</span>
              <div>
                <p className="font-medium text-gray-800">Corn Product</p>
                <p className="text-sm text-gray-500">189 units sold</p>
              </div>
            </div>
            <span className="text-lg font-bold text-orange-600">$1,888</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Analytics

