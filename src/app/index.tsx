
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

// API Types
interface User {
  id: number;
  firstName: string;
  lastName: string;
  age: number;
  email: string;
  phone: string;
  image: string;
  address: {
    city: string;
    state: string;
    country: string;
  };
  company: {
    name: string;
    department: string;
    title: string;
  };
}

interface ApiResponse {
  users: User[];
  total: number;
  skip: number;
  limit: number;
}

const API_URL = "https://dummyjson.com/users";

// Employee Card Component
const EmployeeCard = ({ item }: { item: User }) => {
  return (
    <View style={styles.card}>

      {/* Employee Profile */}
      <View style={styles.cardHeader}>
        <Image
          source={{ uri: item.image }}
          style={styles.profileImage}
        />

        <View style={styles.profileInfo}>
          <Text style={styles.employeeName}>
            {item.firstName} {item.lastName}
          </Text>

          <Text style={styles.designation}>
            {item.company.title}
          </Text>

          <View style={styles.departmentBadge}>
            <Text style={styles.departmentText}>
              {item.company.department}
            </Text>
          </View>
        </View>

        <View style={styles.ageBadge}>
          <Text style={styles.ageText}>{item.age} yrs</Text>
        </View>
      </View>

      <View style={styles.divider} />

      {/* Employee Contact Details */}
      <View style={styles.detailRow}>
        <Text style={styles.detailIcon}>✉</Text>
        <Text style={styles.detailText}>{item.email}</Text>
      </View>

      <View style={styles.detailRow}>
        <Text style={styles.detailIcon}>☎</Text>
        <Text style={styles.detailText}>{item.phone}</Text>
      </View>

      <View style={styles.detailRow}>
        <Text style={styles.detailIcon}>📍</Text>
        <Text style={styles.detailText}>
          {item.address.city}, {item.address.country}
        </Text>
      </View>

      <View style={styles.divider} />

      <Text style={styles.companyName}>
        {item.company.name}
      </Text>

    </View>
  );
};

// Main Screen
export default function Index() {

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  // API Integration
  const fetchUsers = useCallback(async () => {
    try {
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Unable to fetch employees");
      }

      const data: ApiResponse = await response.json();

      setUsers(data.users);

    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Search Functionality
  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return users;

    return users.filter((user) => {
      const fullName =
        `${user.firstName} ${user.lastName}`.toLowerCase();

      return (
        fullName.includes(query) ||
        user.company.department.toLowerCase().includes(query) ||
        user.company.title.toLowerCase().includes(query)
      );
    });
  }, [users, search]);

  // Pull to Refresh
  const onRefresh = () => {
    setRefreshing(true);
    fetchUsers();
  };

  return (
    <SafeAreaView style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.welcomeText}>WELCOME BACK</Text>
          <Text style={styles.heading}>Employees</Text>
          <Text style={styles.subtitle}>
            Manage your team members
          </Text>
        </View>

        <View style={styles.headerIcon}>
          <Text style={styles.headerIconText}>HR</Text>
        </View>
      </View>

      {/* Employee Count */}
      <View style={styles.statsCard}>
        <View>
          <Text style={styles.statsLabel}>
            TOTAL EMPLOYEES
          </Text>
          <Text style={styles.statsNumber}>
            {users.length}
          </Text>
        </View>

        <Text style={styles.statsIcon}>👥</Text>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>⌕</Text>

        <TextInput
          style={styles.searchInput}
          placeholder="Search name, role or department..."
          placeholderTextColor="#9CA3AF"
          value={search}
          onChangeText={setSearch}
        />

        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch("")}>
            <Text style={styles.clearText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Section Heading */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          Team Members
        </Text>

        <Text style={styles.resultCount}>
          {filteredUsers.length} members
        </Text>
      </View>

      {/* Employee List */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#4F46E5" />
          <Text style={styles.loadingText}>
            Loading employees...
          </Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>

          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => {
              setLoading(true);
              fetchUsers();
            }}
          >
            <Text style={styles.retryText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredUsers}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <EmployeeCard item={item} />
          )}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#4F46E5"]}
            />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyText}>
                No employees found
              </Text>
            </View>
          }
        />
      )}

    </SafeAreaView>
  );
}

// Styles
const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 18,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 15,
    marginBottom: 20,
  },

  welcomeText: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "700",
    letterSpacing: 1.5,
  },

  heading: {
    fontSize: 28,
    fontWeight: "800",
    color: "#172033",
    marginTop: 5,
  },

  subtitle: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 4,
  },

  headerIcon: {
    width: 48,
    height: 48,
    backgroundColor: "#E0E7FF",
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },

  headerIconText: {
    color: "#4338CA",
    fontSize: 17,
    fontWeight: "800",
  },

  statsCard: {
    backgroundColor: "#4F46E5",
    padding: 20,
    borderRadius: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },

  statsLabel: {
    color: "#E0E7FF",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
  },

  statsNumber: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "800",
    marginTop: 5,
  },

  statsIcon: {
    fontSize: 34,
  },

  searchContainer: {
    height: 52,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 22,
  },

  searchIcon: {
    fontSize: 25,
    color: "#64748B",
    marginRight: 10,
  },

  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#172033",
  },

  clearText: {
    fontSize: 18,
    color: "#64748B",
    padding: 5,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#172033",
  },

  resultCount: {
    fontSize: 12,
    color: "#64748B",
  },

  listContent: {
    paddingBottom: 25,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#EDF0F5",

    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  profileImage: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: "#E2E8F0",
  },

  profileInfo: {
    flex: 1,
    marginLeft: 13,
  },

  employeeName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#172033",
  },

  designation: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 4,
  },

  departmentBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#EEF2FF",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginTop: 6,
  },

  departmentText: {
    fontSize: 10,
    color: "#4338CA",
    fontWeight: "700",
  },

  ageBadge: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: "flex-start",
  },

  ageText: {
    fontSize: 11,
    color: "#475569",
    fontWeight: "700",
  },

  divider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginVertical: 14,
  },

  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 9,
  },

  detailIcon: {
    width: 25,
    fontSize: 15,
    color: "#64748B",
  },

  detailText: {
    flex: 1,
    fontSize: 12,
    color: "#475569",
  },

  companyName: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "600",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  loadingText: {
    color: "#64748B",
    marginTop: 12,
  },

  errorText: {
    color: "#DC2626",
    fontSize: 14,
  },

  retryButton: {
    backgroundColor: "#4F46E5",
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 15,
  },

  retryText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  emptyText: {
    color: "#64748B",
    fontSize: 15,
  },

});
