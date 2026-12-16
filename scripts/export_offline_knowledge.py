from backend.app.services.offline import PACKAGE_PATH, export_package

if __name__ == "__main__":
    package = export_package()
    print({"output": str(PACKAGE_PATH), "version": package["version"], "records": package["record_count"]})
