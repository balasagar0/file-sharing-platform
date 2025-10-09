import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { 
  CloudArrowUpIcon, 
  FolderIcon, 
  ShareIcon, 
  ShieldCheckIcon,
  ChartBarIcon,
  UserGroupIcon,
  DocumentIcon,
  ServerIcon
} from '@heroicons/react/24/outline'

export default function Home() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <h1 className="text-3xl md:text-5xl font-bold text-gray-800 mb-6">
              Secure File Sharing
              <span className="block text-blue-600">Platform</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Upload, organize, and share your files securely with advanced analytics, 
              folder management, and permission controls. Built for modern teams and individuals.
            </p>
            
            {isAuthenticated ? (
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link 
                  to="/dashboard" 
                  className="btn-primary text-lg px-8 py-4 inline-flex items-center gap-2"
                >
                  <ChartBarIcon className="h-5 w-5" />
                  Go to Dashboard
                </Link>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link 
                  to="/login" 
                  className="btn-primary text-lg px-8 py-4 inline-flex items-center gap-2"
                >
                  <UserGroupIcon className="h-5 w-5" />
                  Sign In
                </Link>
                <Link 
                  to="/signup" 
                  className="btn-secondary text-lg px-8 py-4 inline-flex items-center gap-2"
                >
                  <DocumentIcon className="h-5 w-5" />
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4">
              Powerful Features
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Everything you need to manage and share files efficiently and securely
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* File Upload */}
            <div className="text-center p-6 rounded-lg border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CloudArrowUpIcon className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Easy Upload</h3>
              <p className="text-gray-600">
                Drag and drop files or browse to upload. Support for all file types with progress tracking.
              </p>
            </div>

            {/* Folder Management */}
            <div className="text-center p-6 rounded-lg border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FolderIcon className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Folder Organization</h3>
              <p className="text-gray-600">
                Create folders, organize files, and maintain a clean file structure for better productivity.
              </p>
            </div>

            {/* File Sharing */}
            <div className="text-center p-6 rounded-lg border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShareIcon className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Secure Sharing</h3>
              <p className="text-gray-600">
                Share files with custom permissions, expiration dates, and access controls.
              </p>
            </div>

            {/* Security */}
            <div className="text-center p-6 rounded-lg border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShieldCheckIcon className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Enterprise Security</h3>
              <p className="text-gray-600">
                JWT authentication, encrypted storage, and secure file handling for maximum protection.
              </p>
            </div>

            {/* Analytics */}
            <div className="text-center p-6 rounded-lg border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <ChartBarIcon className="h-6 w-6 text-yellow-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Analytics Dashboard</h3>
              <p className="text-gray-600">
                Track file downloads, user activity, and storage usage with detailed analytics.
              </p>
            </div>

            {/* Cloud Storage */}
            <div className="text-center p-6 rounded-lg border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <ServerIcon className="h-6 w-6 text-indigo-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Cloud Storage</h3>
              <p className="text-gray-600">
                Scalable cloud storage with automatic backups and high availability.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="py-20 bg-blue-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
              Trusted by Thousands
            </h2>
            <p className="text-xl text-blue-100 mb-12">
              Join the growing community of users who trust our platform
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="text-4xl font-bold text-white mb-2">10K+</div>
                <div className="text-blue-100">Files Uploaded</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-white mb-2">5K+</div>
                <div className="text-blue-100">Active Users</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-white mb-2">99.9%</div>
                <div className="text-blue-100">Uptime</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4">
              Ready to Get Started?
            </h2>
          <p className="text-xl text-gray-600 mb-8">
            Create your account today and experience the future of file sharing
          </p>
          
          {!isAuthenticated && (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                to="/signup" 
                className="btn-primary text-lg px-8 py-4 inline-flex items-center gap-2"
              >
                <DocumentIcon className="h-5 w-5" />
                Create Free Account
              </Link>
              <Link 
                to="/login" 
                className="btn-secondary text-lg px-8 py-4 inline-flex items-center gap-2"
              >
                <UserGroupIcon className="h-5 w-5" />
                Sign In
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h3 className="text-xl font-bold text-gray-100 mb-4">My Docs</h3>
            <p className="text-gray-400 mb-6">
              Secure file sharing platform built with modern technologies
            </p>
            <div className="text-sm text-gray-500">
              © 2024 File Sharing Platform. Built with React, Spring Boot, and MySQL.
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
