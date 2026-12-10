include "root" {
    path = find_in_parent_folders("root.hcl")
    expose = true

}


locals {
    parent = read_terragrunt_config(find_in_parent_folders("root.hcl")).locals
    environment = basename(dirname(get_terragrunt_dir())) 
    folder_name = basename(get_terragrunt_dir())
}



terraform {
    source = "${local.parent.tf_url}core/resource-group"
}

inputs = {
    name = "${local.parent.prefix}-${local.parent.name}-${local.environment}-rg"
    location = local.parent.location
}
