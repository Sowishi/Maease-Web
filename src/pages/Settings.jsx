function Settings() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Settings</h1>
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">General Settings</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Site Name</label>
              <input
                type="text"
                defaultValue="MaEase"
                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-orange-400 focus:ring-4 focus:ring-orange-100 transition-all duration-200 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Site Description</label>
              <textarea
                rows="3"
                defaultValue="MaEase Admin Dashboard"
                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-orange-400 focus:ring-4 focus:ring-orange-100 transition-all duration-200 outline-none"
              />
            </div>
            <button className="bg-gradient-to-r from-orange-400 to-amber-500 text-white px-6 py-2 rounded-lg hover:from-orange-500 hover:to-amber-600 transition-all duration-200 shadow-md">
              Save Changes
            </button>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Notification Settings</h2>
          <div className="space-y-4">
            <label className="flex items-center space-x-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-5 h-5 text-orange-500 rounded focus:ring-orange-400" />
              <span className="text-gray-700">Email notifications</span>
            </label>
            <label className="flex items-center space-x-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-5 h-5 text-orange-500 rounded focus:ring-orange-400" />
              <span className="text-gray-700">Push notifications</span>
            </label>
            <label className="flex items-center space-x-3 cursor-pointer">
              <input type="checkbox" className="w-5 h-5 text-orange-500 rounded focus:ring-orange-400" />
              <span className="text-gray-700">SMS notifications</span>
            </label>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Security</h2>
          <div className="space-y-4">
            <button className="w-full bg-gray-100 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-200 transition-colors text-left">
              Change Password
            </button>
            <button className="w-full bg-gray-100 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-200 transition-colors text-left">
              Two-Factor Authentication
            </button>
            <button className="w-full bg-red-100 text-red-600 px-6 py-3 rounded-lg hover:bg-red-200 transition-colors text-left">
              Delete Account
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Settings

