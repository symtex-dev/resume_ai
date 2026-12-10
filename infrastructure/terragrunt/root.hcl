# Shared Terragrunt configuration included by every unit under live/.
# Units read these locals with read_terragrunt_config(find_in_parent_folders("root.hcl")).

locals {
    # Short prefix and project name used to build Azure resource names.
    prefix                = "smtx"
    name                  = "resumeai"
    # Default Azure region; units may override it (e.g. the websites).
    location              = "uksouth"
    # Subscription holding the Terraform state storage account (backend only).
    subscription_id       = get_env("AZURE_BLOB_STORAGE_SUBSCRIPTION_ID")
    # Subscription where workload resources are created (AzureRM provider).
    resource_subscription_id       = get_env("AZURE_RESOURCE_SUBSCRIPTION_ID")
    # Base Git URL of the shared Terraform modules; units append a module path.
    tf_url                = "git::https://github.com/symtex-dev/tf_modules.git//"
    
    resource_group_name  = "SMTX-CRITICAL"
    storage_account_name = "smtxtfstatestorage"
    container_name = "smtx-resume-ai-container"

    

}


# Writes backend.tf into each unit so state is stored in Azure Blob Storage.
# The state key comes from the unit's path relative to this file, so every
# unit gets its own state file (e.g. staging/container.tfstate).
# Authenticates with Azure AD via GitHub OIDC rather than storage access keys.
generate "backend" {
  path      = "backend.tf"
  if_exists = "overwrite_terragrunt"

  contents = <<EOF
terraform {
  backend "azurerm" {
    resource_group_name  = "${local.resource_group_name}"
    storage_account_name = "${local.storage_account_name}"
    container_name       = "${local.container_name}"
    key                  = "${path_relative_to_include()}.tfstate"

    use_azuread_auth = true
    use_oidc        = true
    subscription_id = "${local.subscription_id}"
  }
}
EOF
}

# Writes provider.tf into each unit, targeting the resource subscription.
# Units that define their own generate "provider" block (e.g. the website
# units) replace this one.
#
# resource_providers_to_register registers these Azure resource providers on
# the resource subscription before any resources are created. Registration is
# not stored in state, so destroys never unregister them. The deployment
# identity needs subscription-level permission to register providers
# (e.g. Contributor on the resource subscription).
#   Microsoft.App                 - Container Apps environments, apps and jobs
#   Microsoft.OperationalInsights - Log Analytics workspace used by Container Apps
generate "provider" {
  path      = "provider.tf"
  if_exists = "overwrite_terragrunt"

  contents = <<EOF
provider "azurerm" {
  features {}

  subscription_id = "${local.resource_subscription_id}"

  storage_use_azuread = true

  resource_providers_to_register = [
    "Microsoft.App",
    "Microsoft.OperationalInsights",
  ]
}
EOF

}